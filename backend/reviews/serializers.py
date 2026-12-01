from rest_framework import serializers

from bookings.models import Booking

from .models import Favourite, Review

# Owner: Deep


class ReviewSerializer(serializers.ModelSerializer):
    """Used to create a review and to show reviews on a provider's profile."""

    # The customer sends the booking id; we check it's theirs and Completed below.
    booking = serializers.PrimaryKeyRelatedField(queryset=Booking.objects.all(), write_only=True)
    customer_name = serializers.SerializerMethodField()
    service_title = serializers.CharField(source="booking.service.title", read_only=True, default="")

    class Meta:
        model = Review
        fields = ["id", "booking", "rating", "comment", "created_at", "customer_name", "service_title"]

    def get_customer_name(self, review):
        customer = review.booking.customer
        return customer.first_name or customer.username.split("@")[0]

    def validate_booking(self, booking):
        user = self.context["request"].user
        if booking.customer != user:
            raise serializers.ValidationError("You can only review your own bookings.")
        if booking.status != Booking.Status.COMPLETED:
            raise serializers.ValidationError("You can review a booking once the job is completed.")
        if Review.objects.filter(booking=booking).exists():
            raise serializers.ValidationError("You already reviewed this booking.")
        return booking


class FavouriteSerializer(serializers.ModelSerializer):
    """One saved provider on the Favourites page."""

    provider_id = serializers.IntegerField(source="provider.id")
    provider_name = serializers.CharField(source="provider.business_name")
    city = serializers.CharField(source="provider.city")
    photo = serializers.ImageField(source="provider.photo")

    class Meta:
        model = Favourite
        fields = ["id", "provider_id", "provider_name", "city", "photo", "created_at"]
