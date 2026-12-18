from django.test import TestCase


from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.reverse import reverse

from .models import Project, ProjectMembership,Task

User = get_user_model()


class ProjectPermissionTests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username="owner",
            email="owner@test.com",
            password="TestPassword123!"
        )

        self.member = User.objects.create_user(
            username="member",
            email="member@test.com",
            password="TestPassword123!"
        )

        self.outsider = User.objects.create_user(
            username="outsider",
            email="outsider@test.com",
            password="TestPassword123!"
        )

        self.project = Project.objects.create(
            user=self.owner,
            name="Test Project",
            description="Project for testing"
        )

        ProjectMembership.objects.create(
            project=self.project,
            user=self.member
        )

        self.project_list_url = reverse("project-list")
        self.project_detail_url = reverse(
            "project-detail",
            kwargs={"pk": self.project.id}
        )

    def test_owner_can_view_project(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(self.project_list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_member_can_view_project(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.get(self.project_list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_outsider_cannot_view_project(self):
        self.client.force_authenticate(user=self.outsider)

        response = self.client.get(self.project_detail_url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_member_cannot_edit_project(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.patch(
            self.project_detail_url,
            {"name": "Changed Name"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_member_cannot_delete_project(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.delete(self.project_detail_url)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_can_edit_project(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.patch(
            self.project_detail_url,
            {"name": "Updated Project"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.project.refresh_from_db()
        self.assertEqual(self.project.name, "Updated Project")

    def test_owner_can_view_project_tasks(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(
            reverse("task-list"),
            {"project": self.project.id}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)


    def test_member_can_view_project_tasks(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.get(
            reverse("task-list"),
            {"project": self.project.id}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)


    def test_outsider_cannot_view_project_tasks(self):
        self.client.force_authenticate(user=self.outsider)

        response = self.client.get(
            reverse("task-list"),
            {"project": self.project.id}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)
    def test_owner_can_create_task(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            reverse("task-list"),
            {
                "project": self.project.id,
                "title": "Owner Task",
                "description": "Created by owner",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)


    def test_member_can_create_task(self):
        self.client.force_authenticate(user=self.member)

        response = self.client.post(
            reverse("task-list"),
            {
                "project": self.project.id,
                "title": "Member Task",
                "description": "Created by member",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)


    def test_outsider_cannot_create_task(self):
        self.client.force_authenticate(user=self.outsider)

        response = self.client.post(
            reverse("task-list"),
            {
                "project": self.project.id,
                "title": "Outsider Task",
                "description": "Should be rejected",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
    def test_owner_can_update_task(self):
        self.client.force_authenticate(user=self.owner)

        task = Task.objects.create(
            project=self.project,
            title="Original Task",
        )

        response = self.client.patch(
            reverse("task-detail", args=[task.id]),
            {"title": "Updated Task"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)


    def test_member_can_update_task(self):
        self.client.force_authenticate(user=self.member)

        task = Task.objects.create(
            project=self.project,
            title="Original Task",
        )

        response = self.client.patch(
            reverse("task-detail", args=[task.id]),
            {"title": "Updated by Member"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)


    def test_owner_can_delete_task(self):
        self.client.force_authenticate(user=self.owner)

        task = Task.objects.create(
            project=self.project,
            title="Task to Delete",
        )

        response = self.client.delete(
            reverse("task-detail", args=[task.id])
        )

        self.assertEqual(response.status_code, 204)


    def test_member_can_delete_task(self):
        self.client.force_authenticate(user=self.member)

        task = Task.objects.create(
            project=self.project,
            title="Task to Delete",
        )

        response = self.client.delete(
            reverse("task-detail", args=[task.id])
        )

        self.assertEqual(response.status_code, 204)
    def test_unauthenticated_user_cannot_view_projects(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(reverse("project-list"))

        self.assertEqual(response.status_code, 401)


    def test_unauthenticated_user_cannot_view_tasks(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(
            reverse("task-list"),
            {"project": self.project.id},
        )

        self.assertEqual(response.status_code, 401)