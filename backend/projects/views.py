from .models import Project,Task,ProjectMembership
from .serializers import ProjectSerializer,TaskSerializer,ProjectMembershipSerializer
from rest_framework import viewsets
from rest_framework import permissions
from django.db.models import Q
from rest_framework.exceptions import PermissionDenied
from django.contrib.auth import get_user_model
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.generics import get_object_or_404


User = get_user_model()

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

        
    @action(detail=False, methods=["get"], url_path="search-users")
    def search_users(self, request):
        project_id = request.query_params.get("project")
        query = request.query_params.get("q", "").strip()

        if not project_id:
            return Response(
                {"detail": "Project ID is required."},
                status=400
            )

        project = get_object_or_404(
            Project,
            id=project_id,
            user=request.user
        )

        if len(query) < 2:
            return Response([])

        existing_member_ids = ProjectMembership.objects.filter(
            project=project
        ).values_list("user_id", flat=True)

        users = User.objects.filter(
            Q(username__icontains=query) |
            Q(email__icontains=query)
        ).exclude(
            Q(id=request.user.id) |
            Q(id__in=existing_member_ids)
        ).order_by("username")[:10]

        return Response([
            {
                "id": user.id,
                "username": user.username,
                "email": user.email
            }
            for user in users
        ])
