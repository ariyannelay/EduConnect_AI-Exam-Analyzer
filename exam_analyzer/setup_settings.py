import os

settings_path = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\backend\backend\settings.py"

with open(settings_path, "r", encoding="utf-8") as f:
    text = f.read()

# Add to installed apps
text = text.replace(
    "'django.contrib.staticfiles',",
    "'django.contrib.staticfiles',\n    'rest_framework',\n    'corsheaders',\n    'users',\n    'materials',\n    'exams',\n    'ml_services',"
)

# Add CORS middleware
text = text.replace(
    "'django.middleware.security.SecurityMiddleware',",
    "'django.middleware.security.SecurityMiddleware',\n    'corsheaders.middleware.CorsMiddleware',"
)

# Add custom user model & other settings
append_text = """

AUTH_USER_MODEL = 'users.CustomUser'
CORS_ALLOW_ALL_ORIGINS = True

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    )
}

import os
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'AUTH_HEADER_TYPES': ('Bearer',),
}
"""

text += append_text

with open(settings_path, "w", encoding="utf-8") as f:
    f.write(text)

print("Settings updated successfully.")
