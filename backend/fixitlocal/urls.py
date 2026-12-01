"""Root URLs: /api/... for the REST API, everything else serves the React build."""
from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import TemplateView
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/accounts/", include("accounts.urls")),
    path("api/services/", include("services.urls")),
    path("api/bookings/", include("bookings.urls")),
    path("api/reviews/", include("reviews.urls")),
    path("api/history/", include("history.urls")),
    path("api/pages/", include("pages.urls")),
]

# Uploaded pictures (team photos, provider photos). Django's usual static()
# helper only works with DEBUG on, so we serve them ourselves to work online too.
urlpatterns += [
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
]

# Catch-all: let React Router handle any other path.
# "admin" has no slash here, so /admin is left for Django, which adds the slash.
# Only when the React build exists: on Render the React pages live on Netlify.
if (settings.FRONTEND_DIST / "index.html").exists():
    urlpatterns += [
        re_path(r"^(?!api/|admin|static/|media/).*$", TemplateView.as_view(template_name="index.html")),
    ]
