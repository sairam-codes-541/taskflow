from rest_framework import serializers
from .models import Project,Task

class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = "__all__"
        read_only_fields=["id","user","created_at"]


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model =Task
        fields = "__all__"
        read_only_fields = ["id","created_at"]

    def validate_project(self, project):
        request = self.context.get("request")

        if project.user != request.user:
            raise serializers.ValidationError("you can't add tasks for other's project")
        return   project

