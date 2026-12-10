from django.db import models
from django.conf import settings

class Project(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL,
                             on_delete=models.CASCADE)

    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(default="active",max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Task(models.Model):
    STATUS_CHOICES=[
        ("todo","TO DO"),
        ("in_progress","IN PROGRESS"),
        ("completed","COMPLETED"),
    ]

    project = models.ForeignKey(
        Project,on_delete=models.CASCADE,related_name="tasks"
    )

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(choices=STATUS_CHOICES,max_length=20,default="todo")
    due_date = models.DateTimeField(blank=True,null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title