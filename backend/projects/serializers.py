from rest_framework import serializers
from .models import Project,Task,ProjectMembership

class ProjectSerializer(serializers.ModelSerializer):
    total_tasks = serializers.SerializerMethodField()
    completed_tasks = serializers.SerializerMethodField()
    todo_tasks = serializers.SerializerMethodField()
    in_progress_tasks = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id", "user", "name", "description",
            "status", "created_at", "total_tasks","due_date",
            "completed_tasks","todo_tasks","in_progress_tasks",
    
        ]
        read_only_fields = ["id", "user", "created_at"]

    def get_total_tasks(self, obj):
        return obj.tasks.count()

    def get_completed_tasks(self, obj):
        return obj.tasks.filter(status="completed").count()

    def get_todo_tasks(self,obj):
        return obj.tasks.filter(status="todo").count()
    def get_in_progress_tasks(self,obj):
        return obj.tasks.filter(status="in_progress").count()

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model =Task
        fields = "__all__"
        read_only_fields = ["id","created_at"]

    def validate_project(self, project):
        request = self.context.get("request")

        is_owner =  project.user == request.user
        is_memeber = ProjectMembership.objects.filter(project = project,user=request.user).exists()

        if not is_owner and  not is_memeber:
            raise serializers.ValidationError("You don't have permision to add tasks to this project")
        return project


class ProjectMembershipSerializer(serializers.ModelSerializer):

    username = serializers.CharField(source="user.username",read_only=True)
    email = serializers.EmailField(source="user.email",read_only=True)

    class Meta:
        model = ProjectMembership
        fields = ["id","project","user","username","email","joined_at"]
        read_only_fields=["id","joined_at","username","email"]

    def validate_project(self,project):
        request = self.context.get("request")

        if project.user != request.user:
            raise serializers.ValidationError("you can only add memebers to your own projects")
        return project
    def validate_user(self,user):
        request = self.context.get("request")

        if user == request.user:
            raise serializers.ValidationError("The project owner is already a member.")
        return user
