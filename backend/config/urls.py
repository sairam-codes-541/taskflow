
from django.contrib import admin
from django.urls import path,include
import projects

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/',include("projects.urls"))
]
