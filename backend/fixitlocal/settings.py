"""Django settings for the FixIt Local project."""
import os
import sys
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Secrets like DATABASE_URL live in backend/.env, which is not in git.
load_dotenv(BASE_DIR / ".env")

FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-insecure-key-change-me")
# On your computer DEBUG is on. On Render we set DJANGO_DEBUG=0.
DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"

# The Netlify website, e.g. https://fixit-local.netlify.app (set on Render).
FRONTEND_URL = os.environ.get("FRONTEND_URL", "").rstrip("/")

ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
# Render tells us our own address, e.g. fixit-local.onrender.com.
if os.environ.get("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(os.environ["RENDER_EXTERNAL_HOSTNAME"])
# Netlify forwards /api requests to Render, so allow the Netlify address too.
if FRONTEND_URL:
    ALLOWED_HOSTS.append(FRONTEND_URL.split("://")[-1])

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "accounts",
    "services",
    "bookings",
    "reviews",
    "history",
    "pages",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # WhiteNoise lets Django serve its own CSS and JS (for the admin) online.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "history.middleware.VisitTrackingMiddleware",
]

ROOT_URLCONF = "fixitlocal.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        # The React build's index.html is served as a template.
        "DIRS": [FRONTEND_DIST],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "fixitlocal.wsgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

# Use Supabase when DATABASE_URL is set, otherwise stay on SQLite.
# Tests always run on SQLite so they never touch the shared database.
DATABASE_URL = os.environ.get("DATABASE_URL")
if DATABASE_URL and "test" not in sys.argv:
    DATABASES["default"] = dj_database_url.parse(DATABASE_URL, ssl_require=True)
    # Give up after 10 seconds instead of hanging if Supabase can not be reached.
    DATABASES["default"]["OPTIONS"]["connect_timeout"] = 10

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "America/Toronto"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
# collectstatic copies all CSS and JS here when Render builds the site.
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [FRONTEND_DIST] if FRONTEND_DIST.exists() else []

MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# ID documents go here instead of media/, because media/ can be opened by URL.
PRIVATE_MEDIA_ROOT = BASE_DIR / "private_uploads"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Password reset emails are printed to the terminal during development.
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
}

# Vite dev server runs on :5173 and proxies /api to Django.
CSRF_TRUSTED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
if FRONTEND_URL:
    CSRF_TRUSTED_ORIGINS.append(FRONTEND_URL)

# Online the site runs on https, so only send cookies over https.
if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
