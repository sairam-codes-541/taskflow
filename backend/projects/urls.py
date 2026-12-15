from django.urls import path,include
from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet,TaskViewSet,ProjectMembershipViewSet

router = DefaultRouter()

router.register("projects",ProjectViewSet,basename="project");
router.register("tasks",TaskViewSet,basename="task")
router.register("memberships",ProjectMembershipViewSet,basename="memberships")

urlpatterns = [
    path("",include(router.urls))
] 