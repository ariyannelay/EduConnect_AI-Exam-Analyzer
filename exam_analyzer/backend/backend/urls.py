from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('users.urls')),
    path('api/ml/', include('ml_services.urls')),
    # path('api/materials/', include('materials.urls')),
    # path('api/exams/', include('exams.urls')),
]
