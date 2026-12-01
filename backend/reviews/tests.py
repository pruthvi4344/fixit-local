from datetime import timedelta

from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import ProviderProfile
from bookings.models import Booking, TimeSlot

from .models import Favourite, Review

# Owner: Deep
PASSWORD = "Fix1t-Local-2026"


class ReviewAndFavouriteTests(APITestCase):
    def setUp(self):
        pro_user = User.objects.create_user("pro@example.com", password=PASSWORD)
        self.provider = ProviderProfile.objects.create(
            user=pro_user, phone="1", business_name="Pro Plumbing", status="verified"
        )
        self.customer = User.objects.create_user("cust@example.com", password=PASSWORD, first_name="Cathy")
        self.stranger = User.objects.create_user("other@example.com", password=PASSWORD)
        slot = TimeSlot.objects.create(
            provider=self.provider,
            date=timezone.localdate() + timedelta(days=1),
            start_time="09:00",
            end_time="10:00",
            is_booked=True,
        )
        self.booking = Booking.objects.create(customer=self.customer, slot=slot)

    def review(self, rating=5):
        return self.client.post("/api/reviews/", {"booking": self.booking.id, "rating": rating, "comment": "Great"})

    # --- reviews -------------------------------------------------------
    def test_review_only_after_completed(self):
        self.client.force_login(self.customer)
        self.assertEqual(self.review().status_code, 400)  # still pending
        self.booking.status = Booking.Status.COMPLETED
        self.booking.save()
        self.assertEqual(self.review().status_code, 201)
        self.assertEqual(self.review().status_code, 400)  # can't review twice
        self.assertEqual(Review.objects.count(), 1)

    def test_rating_must_be_1_to_5_and_own_booking(self):
        self.booking.status = Booking.Status.COMPLETED
        self.booking.save()
        self.client.force_login(self.stranger)
        self.assertEqual(self.review().status_code, 400)  # not their booking
        self.client.force_login(self.customer)
        self.assertEqual(self.review(rating=0).status_code, 400)
        self.assertEqual(self.review(rating=6).status_code, 400)
        self.assertEqual(Review.objects.count(), 0)

    def test_profile_shows_average_rating(self):
        self.booking.status = Booking.Status.COMPLETED
        self.booking.save()
        Review.objects.create(booking=self.booking, rating=4, comment="Good")
        data = self.client.get(f"/api/reviews/providers/{self.provider.id}/").json()
        self.assertEqual(data["average"], 4)
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["reviews"][0]["customer_name"], "Cathy")
        # My Bookings now shows the stars given.
        self.client.force_login(self.customer)
        self.assertEqual(self.client.get("/api/bookings/mine/").json()[0]["review_rating"], 4)

    # --- favourites ----------------------------------------------------
    def test_heart_button_toggles_favourite(self):
        self.client.force_login(self.customer)
        url = f"/api/reviews/favourites/{self.provider.id}/"
        self.assertFalse(self.client.get(url).json()["is_favourite"])
        self.assertTrue(self.client.post(url).json()["is_favourite"])
        self.assertEqual(self.client.get("/api/reviews/favourites/").json()[0]["provider_name"], "Pro Plumbing")
        self.assertFalse(self.client.post(url).json()["is_favourite"])  # second click removes it
        self.assertEqual(Favourite.objects.count(), 0)

    def test_guest_and_provider_cannot_favourite(self):
        url = f"/api/reviews/favourites/{self.provider.id}/"
        self.assertIn(self.client.post(url).status_code, (401, 403))
        self.client.force_login(self.provider.user)
        self.assertEqual(self.client.post(url).status_code, 403)
