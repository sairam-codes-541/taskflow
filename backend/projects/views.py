from .models import Project,Task,ProjectMembership
from .serializers import ProjectSerializer,TaskSerializer,ProjectMembershipSerializer
from rest_framework import viewsets
from rest_framework import permissions

class ProjectViewSet(viewsets.ModelViewSet):
    
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(user = self.request.user).order_by("-created_at")
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class TaskViewSet(viewsets.ModelViewSet):
    permission_classes=[permissions.IsAuthenticated]
    serializer_class= TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.filter(project__user=self.request.user)

        project_id = self.request.query_params.get("project")

        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset.order_by("created_at")


class ProjectMembershipViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectMembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ProjectMembership.objects.filter(project__user=self.request.user).select_related("project","user")