from .models import Project,Task,ProjectMembership
from .serializers import ProjectSerializer,TaskSerializer,ProjectMembershipSerializer
from rest_framework import viewsets
from rest_framework import permissions
from django.db.models import Q
from rest_framework.exceptions import PermissionDenied

class ProjectViewSet(viewsets.ModelViewSet):

    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            Q(user=self.request.user) |
            Q(memberships__user=self.request.user)
        ).distinct().order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def update(self, request, *args, **kwargs):
        project = self.get_object()

        if project.user != request.user:
            raise PermissionDenied("Only the project owner can edit this project.")

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        project = self.get_object()

        if project.user != request.user:
            raise PermissionDenied("Only the project owner can delete this project.")

        return super().destroy(request, *args, **kwargs)
class TaskViewSet(viewsets.ModelViewSet):
    permission_classes=[permissions.IsAuthenticated]
    serializer_class= TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.filter(Q(project__user=self.request.user) | Q(project__memberships__user=self.request.user)).distinct()

        project_id = self.request.query_params.get("project")

        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset.order_by("created_at")

class ProjectMembershipViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectMembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = ProjectMembership.objects.filter(
            Q(project__user=self.request.user) |
            Q(project__memberships__user=self.request.user)
        ).distinct().select_related("project", "user")

        project_id = self.request.query_params.get("project")

        if project_id:
            queryset = queryset.filter(project_id=project_id)

        return queryset

    def update(self, request, *args, **kwargs):
        membership = self.get_object()

        if membership.project.user != request.user:
            raise PermissionDenied(
                "Only the project owner can update members."
            )

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        membership = self.get_object()

        if membership.project.user != request.user:
            raise PermissionDenied(
                "Only the project owner can remove members."
            )

        return super().destroy(request, *args, **kwargs)