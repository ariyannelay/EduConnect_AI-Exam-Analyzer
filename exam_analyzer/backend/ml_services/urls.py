"""
urls.py — URL routing for the ml_services API module.
"""
from django.urls import path
from .views import GradeImageView, GradeTextView, MLHealthView

urlpatterns = [
    path("grade-image/", GradeImageView.as_view(), name="ml-grade-image"),
    path("grade-text/",  GradeTextView.as_view(),  name="ml-grade-text"),
    path("health/",      MLHealthView.as_view(),    name="ml-health"),
]
