from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

# Owner: Deep


class Review(models.Model):
    """A customer's rating of a finished job. Only allowed once the booking is Completed."""

    # One-to-one: each booking can be reviewed only once.
    booking = models.OneToOneField("bookings.Booking", on_delete=models.CASCADE, related_name="review")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-created_at"]  # newest first

    def __str__(self):
        return f"{self.rating}★ for {self.booking.provider}"


class Favourite(models.Model):
    """A provider a customer saved with the ♥ button."""

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favourites")
    provider = models.ForeignKey("accounts.ProviderProfile", on_delete=models.CASCADE, related_name="favourited_by")
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-created_at"]
        # A customer can't save the same provider twice.
        constraints = [
            models.UniqueConstraint(fields=["customer", "provider"], name="unique_favourite"),
        ]

    def __str__(self):
        return f"{self.customer} ♥ {self.provider}"
