from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

# Owner: Devarsh


class TimeSlot(models.Model):
    """A date and time a provider is free to take a job."""

    provider = models.ForeignKey("accounts.ProviderProfile", on_delete=models.CASCADE, related_name="time_slots")
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_booked = models.BooleanField(default=False)  # True once a customer has booked it

    class Meta:
        ordering = ["date", "start_time"]
        constraints = [
            models.UniqueConstraint(fields=["provider", "date", "start_time"], name="unique_provider_slot_start"),
        ]

    def __str__(self):
        return f"{self.provider} {self.date} {self.start_time:%H:%M}-{self.end_time:%H:%M}"

    def clean(self):
        if self.start_time and self.end_time and self.end_time <= self.start_time:
            raise ValidationError("The end time must be after the start time.")


class Booking(models.Model):
    """A customer booking one of a provider's time slots. Fields and statuses: Deep."""

    # The life of a booking:
    #   Pending  -> the customer just booked, waiting for the provider
    #   Accepted -> the provider said yes
    #   Completed -> the provider finished the job (now the customer can review)
    #   Cancelled -> the customer cancelled, so the slot is free again
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")
    provider = models.ForeignKey("accounts.ProviderProfile", on_delete=models.CASCADE, related_name="bookings")
    # SET_NULL: if the provider later deletes the service, the old booking stays.
    service = models.ForeignKey(
        "services.Service", on_delete=models.SET_NULL, null=True, blank=True, related_name="bookings"
    )
    # A ForeignKey (not one-to-one) so a slot can be booked again after a cancellation.
    # slot.is_booked is what stops two active bookings on the same slot.
    slot = models.ForeignKey(TimeSlot, on_delete=models.CASCADE, related_name="bookings")
    address = models.CharField(max_length=255, blank=True, default="")  # where the job is
    note = models.TextField(blank=True, default="")  # e.g. "the tap under the kitchen sink leaks"
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["slot__date", "slot__start_time"]

    def __str__(self):
        return f"{self.customer} -> {self.slot} ({self.status})"

    def save(self, *args, **kwargs):
        # The provider is always the person who owns the slot, so fill it in automatically.
        if self.provider_id is None and self.slot_id is not None:
            self.provider = self.slot.provider
        super().save(*args, **kwargs)
