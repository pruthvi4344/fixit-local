from django.db import models

# Owner: Haris


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.subject} — {self.name} ({self.email})"


class TeamMember(models.Model):
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=120)
    photo = models.ImageField(upload_to="team/", blank=True, null=True)
    short_bio = models.TextField()

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.name} ({self.role})"