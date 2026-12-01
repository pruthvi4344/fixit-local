from django.urls import path
from . import views

# Owner: Haris

urlpatterns = [
    path("contact/", views.ContactMessageCreateView.as_view(), name="contact-create"),
    path("team/", views.TeamMemberListView.as_view(), name="team-list"),
]