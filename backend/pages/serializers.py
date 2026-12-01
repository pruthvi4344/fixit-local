from rest_framework import serializers
from .models import ContactMessage, TeamMember

# Owner: Haris


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "date"]
        read_only_fields = ["id", "date"]


class TeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMember
        fields = ["id", "name", "role", "photo", "short_bio"]