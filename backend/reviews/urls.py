from django.urls import path

from . import views

# Owner: Deep
urlpatterns = [
    path("", views.ReviewCreateView.as_view(), name="review-create"),
    path("providers/<int:pk>/", views.ProviderReviewsView.as_view(), name="provider-reviews"),
    path("favourites/", views.MyFavouritesView.as_view(), name="my-favourites"),
    path("favourites/<int:pk>/", views.FavouriteToggleView.as_view(), name="favourite-toggle"),
]
