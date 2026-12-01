from django.contrib import admin
from .models import ContactMessage, TeamMember

# Owner: Haris


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "date")
    search_fields = ("name", "email", "subject", "message")
    readonly_fields = ("date",)


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ("name", "role")
    search_fields = ("name", "role")