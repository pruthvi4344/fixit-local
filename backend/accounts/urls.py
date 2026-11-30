from django.urls import path, include

from . import views

urlpatterns = [
    path("register/", views.RegisterView.as_view()),
    path("login/", views.LoginView.as_view()),
    path("logout/", views.LogoutView.as_view()),
    path("me/", views.MeView.as_view()),
    path("provider/profile/", views.ProviderProfileView.as_view()),
    path("providers/<int:pk>/id-document/", views.ProviderDocumentView.as_view(), name="provider-id-document"),
    # Staff verification page
    path("staff/providers/", views.StaffProviderListView.as_view()),
    path("staff/providers/<int:pk>/approve/", views.StaffApproveView.as_view()),
    path("staff/providers/<int:pk>/reject/", views.StaffRejectView.as_view()),
    path('', include('django.contrib.auth.urls')),
]