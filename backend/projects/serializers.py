from rest_framework import serializers
from .models import Project,Task,ProjectMembership

class ProjectSerializer(serializers.ModelSerializer):
    total_tasks = serializers.SerializerMethodField()
    completed_tasks = serializers.SerializerMethodField()
    todo_tasks = serializers.SerializerMethodField()
    in_progress_tasks = serializers.SerializerMethodField()
    owner_username = serializers.CharField(
                    source="user.username",
                    read_only=True
                )

    class Meta:
        model = Project
        fields = [
            "id", "user", "name", "description","owner_username",
            "status", "created_at", "total_tasks","due_date",
            "completed_tasks","todo_tasks","in_progress_tasks",
    
        ]
        read_only_fields = ["id", "user","created_at"]
        extra_kwargs={
            "name":{
                "required":True,
                "min_length":3,
                "error_messages":{
                    "required":"Project name is required.",
                    "min_length":"Project name is must be at least 3 charcters long."
                }
            },
            "description": {
                "required": True,
                "error_messages": {
                    "required": "Project description is required."
                }
            }
        }
        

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
        extra_kwargs = {
            "title": {
                "required": True,
                "min_length": 3,
                "error_messages": {
                    "required": "Task title is required.",
                    "min_length": "Task title must be at least 3 characters long."
                }
            },
            "description": {
                "required": True,
                "error_messages": {
                    "required": "Task description is required."
                }
            }
        }

    def validate_project(self, project):
        request = self.context.get("request")

        is_owner =  project.user == request.user
        is_memeber = ProjectMembership.objects.filter(project = project,user=request.user).exists()

        if not is_owner and  not is_memeber:
            raise serializers.ValidationError("You don't have permision to add tasks to this project")
        return project
    def validate(self, attrs):
        project = attrs.get(
            "project",
            self.instance.project if self.instance else None
        )

        assigned_to = attrs.get(
            "assigned_to",
            self.instance.assigned_to if self.instance else None
        )

        if assigned_to and project:
            is_owner = project.user_id == assigned_to.id

            is_member = ProjectMembership.objects.filter(
                project_id=project.id,
                user_id=assigned_to.id
            ).exists()

            if not is_owner and not is_member:
                raise serializers.ValidationError({
                    "assigned_to": "You can only assign tasks to project owner or members."
                })

        return attrs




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
