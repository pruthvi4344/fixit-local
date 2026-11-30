from django.contrib.auth import authenticate, login, logout
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import generics, permissions
from .models import ProviderProfile
from .serializers import (
    LoginSerializer,
    ProviderProfileSerializer,
    RegisterSerializer,
    StaffProviderSerializer,
    user_data,
)

# Owner: Haris


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        # We don't log them in here, they go to the Login page next.
        return Response({"message": "Account created, please log in"}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            request,
            username=serializer.validated_data["email"].lower(),
            password=serializer.validated_data["password"],
        )
        if user is None:
            # Same message either way, so nobody can test which emails exist.
            return Response({"detail": "Invalid email or password."}, status=status.HTTP_400_BAD_REQUEST)
        login(request, user)
        return Response({"user": user_data(user)})


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response({"message": "Logged out"})


@method_decorator(ensure_csrf_cookie, name="dispatch")
class MeView(APIView):
    """React calls this on page load to find out who is logged in."""

    permission_classes = [AllowAny]

    def get(self, request):
        if request.user.is_authenticated:
            return Response({"user": user_data(request.user)})
        return Response({"user": None})
    
    def patch(self, request):
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        user = request.user
        # Update user profile fields if provided in request
        if "first_name" in request.data:
            user.first_name = request.data["first_name"]
        if "last_name" in request.data:
            user.last_name = request.data["last_name"]
        if "phone_number" in request.data and hasattr(user, "phone_number"):
            user.phone_number = request.data["phone_number"]

        user.save()
        return Response({"user": user_data(user), "message": "Profile updated successfully"})

class ProviderProfileView(APIView):
    """The logged in provider reads and submits their verification form."""

    permission_classes = [IsAuthenticated]

    def get_profile(self, request):
        return get_object_or_404(ProviderProfile, user=request.user)

    def get(self, request):
        return Response(ProviderProfileSerializer(self.get_profile(request), context={"request": request}).data)

    def post(self, request):
        profile = self.get_profile(request)
        if not profile.can_submit:
            return Response(
                {"detail": "Your profile can't be changed while it is pending or verified."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = ProviderProfileSerializer(profile, data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        # Sending the form moves it to Pending and clears any old rejection.
        serializer.save(status=ProviderProfile.Status.PENDING, rejection_reason="")
        return Response(serializer.data)


class ProviderDocumentView(APIView):
    """Lets an admin open a provider's ID document from the admin panel."""

    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        profile = get_object_or_404(ProviderProfile, pk=pk)
        if not profile.id_document:
            raise Http404
        return FileResponse(profile.id_document.open("rb"), as_attachment=True)



# ---------- Staff verification page ----------
# Only staff users (is_staff=True) can use these. IsAdminUser checks that.


class StaffProviderListView(generics.ListAPIView):
    """GET /api/accounts/staff/providers/?status=pending  ->  the cards for one tab."""

    serializer_class = StaffProviderSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        status_name = self.request.GET.get("status", ProviderProfile.Status.PENDING)
        return (
            ProviderProfile.objects.filter(status=status_name)
            .select_related("user")
            .prefetch_related("categories")
            .order_by("business_name")
        )


class StaffApproveView(APIView):
    """POST /api/accounts/staff/providers/<id>/approve/  ->  status becomes Verified."""

    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        profile = get_object_or_404(ProviderProfile, pk=pk)
        if profile.status != ProviderProfile.Status.PENDING:
            return Response({"detail": "Only pending providers can be approved."}, status=status.HTTP_400_BAD_REQUEST)
        profile.status = ProviderProfile.Status.VERIFIED
        profile.rejection_reason = ""
        profile.save()
        return Response(StaffProviderSerializer(profile, context={"request": request}).data)


class StaffRejectView(APIView):
    """POST /api/accounts/staff/providers/<id>/reject/ {"reason": "..."}  ->  status becomes Rejected."""

    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        profile = get_object_or_404(ProviderProfile, pk=pk)
        if profile.status != ProviderProfile.Status.PENDING:
            return Response({"detail": "Only pending providers can be rejected."}, status=status.HTTP_400_BAD_REQUEST)
        reason = request.data.get("reason", "").strip()
        if not reason:
            # The provider needs to know what to fix.
            return Response({"reason": ["Please give a reason so the provider can fix it."]}, status=status.HTTP_400_BAD_REQUEST)
        profile.status = ProviderProfile.Status.REJECTED
        profile.rejection_reason = reason
        profile.save()
        return Response(StaffProviderSerializer(profile, context={"request": request}).data)