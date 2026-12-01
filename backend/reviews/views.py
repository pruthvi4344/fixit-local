from django.db.models import Avg
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import ProviderProfile
from bookings.views import IsCustomer

from .models import Favourite, Review
from .serializers import FavouriteSerializer, ReviewSerializer

# Owner: Deep


class ReviewCreateView(generics.CreateAPIView):
    """POST /api/reviews/  {booking, rating, comment}

    The checks (own booking, Completed, not reviewed yet) are in ReviewSerializer.validate_booking.
    """

    serializer_class = ReviewSerializer
    permission_classes = [IsCustomer]


class ProviderReviewsView(APIView):
    """GET /api/reviews/providers/<id>/  -> the average rating and every review, for the profile page."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        reviews = Review.objects.filter(booking__provider_id=pk).select_related("booking__customer", "booking__service")
        average = reviews.aggregate(avg=Avg("rating"))["avg"]  # None if there are no reviews
        return Response({
            "average": round(average, 1) if average else None,
            "count": reviews.count(),
            "reviews": ReviewSerializer(reviews, many=True).data,
        })


class MyFavouritesView(generics.ListAPIView):
    """GET /api/reviews/favourites/  -> the customer's saved providers."""

    serializer_class = FavouriteSerializer
    permission_classes = [IsCustomer]

    def get_queryset(self):
        return Favourite.objects.filter(customer=self.request.user).select_related("provider")


class FavouriteToggleView(APIView):
    """The ♥ button on a provider's profile.

    GET  /api/reviews/favourites/<provider id>/  -> {"is_favourite": true/false}
    POST /api/reviews/favourites/<provider id>/  -> saves it, or removes it if it was already saved
    """

    permission_classes = [IsCustomer]

    def get(self, request, pk):
        is_favourite = Favourite.objects.filter(customer=request.user, provider_id=pk).exists()
        return Response({"is_favourite": is_favourite})

    def post(self, request, pk):
        provider = get_object_or_404(ProviderProfile, pk=pk, status=ProviderProfile.Status.VERIFIED)
        favourite, created = Favourite.objects.get_or_create(customer=request.user, provider=provider)
        if not created:
            # It was already saved, so this click removes it.
            favourite.delete()
        return Response({"is_favourite": created})
