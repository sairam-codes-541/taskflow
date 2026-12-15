from django.db import models
from django.conf import settings

class Project(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL,
                             on_delete=models.CASCADE)

    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(default="active",max_length=20)
    due_date = models.DateTimeField(blank=True,null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
class ProjectMembership(models.Model):
    project = models.ForeignKey(Project,on_delete=models.CASCADE,related_name="memberships")
    user = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE)

    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together=("project","user")
    def __str__(self):
        return f"{self.user} - {self.project}"


class Task(models.Model):
    STATUS_CHOICES=[
        ("todo","TO DO"),
        ("in_progress","IN PROGRESS"),
        ("completed","COMPLETED"),
    ]
    PRIORITY_CHOICES=[
        ("low","Low"),
        ("medium","Medium"),
        ("high","High"),
    ]

    project = models.ForeignKey(
        Project,on_delete=models.CASCADE,related_name="tasks"
    )

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(choices=STATUS_CHOICES,max_length=20,default="todo")
    due_date = models.DateTimeField(blank=True,null=True)
    priority=models.CharField(choices=PRIORITY_CHOICES,max_length=10,default="medium")
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL,
                                    on_delete=models.SET_NULL,
                                    null=True,
                                    blank=True,
                                    related_name="assigned_tasks")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title