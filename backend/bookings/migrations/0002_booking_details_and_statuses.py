# Deep: adds provider, service, address, note and the Completed/Cancelled statuses to Booking.

import django.db.models.deletion
from django.db import migrations, models


def copy_provider_from_slot(apps, schema_editor):
    """Bookings made before this change get their provider from their slot."""
    Booking = apps.get_model("bookings", "Booking")
    for booking in Booking.objects.select_related("slot"):
        booking.provider_id = booking.slot.provider_id
        booking.save(update_fields=["provider"])


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0003_providerprofile_city"),
        ("bookings", "0001_initial"),
        ("services", "0004_service_duration_servicecategory_description_and_more"),
    ]

    operations = [
        migrations.AlterField(
            model_name="booking",
            name="slot",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE, related_name="bookings", to="bookings.timeslot"
            ),
        ),
        # 1) add provider as optional, 2) fill it in, 3) make it required.
        migrations.AddField(
            model_name="booking",
            name="provider",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="bookings",
                to="accounts.providerprofile",
            ),
        ),
        migrations.RunPython(copy_provider_from_slot, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="booking",
            name="provider",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE, related_name="bookings", to="accounts.providerprofile"
            ),
        ),
        migrations.AddField(
            model_name="booking",
            name="service",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="bookings",
                to="services.service",
            ),
        ),
        migrations.AddField(
            model_name="booking",
            name="address",
            field=models.CharField(blank=True, default="", max_length=255),
        ),
        migrations.AddField(
            model_name="booking",
            name="note",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.AlterField(
            model_name="booking",
            name="status",
            field=models.CharField(
                choices=[
                    ("pending", "Pending"),
                    ("accepted", "Accepted"),
                    ("completed", "Completed"),
                    ("cancelled", "Cancelled"),
                ],
                default="pending",
                max_length=20,
            ),
        ),
    ]
