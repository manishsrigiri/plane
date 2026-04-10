from django.db import models

# Module imports
from plane.db.models import ProjectBaseModel


class ProjectEpic(ProjectBaseModel):
    class Status(models.TextChoices):
        TODO = "todo", "Todo"
        IN_PROGRESS = "in_progress", "In Progress"
        DONE = "done", "Done"

    id = models.BigAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.TODO)

    class Meta:
        ordering = ["-created_at"]
        db_table = "plane_epics"

    def __str__(self):
        return self.title


class EpicIssue(ProjectBaseModel):
    epic = models.ForeignKey(ProjectEpic, on_delete=models.CASCADE, related_name="epic_issues")
    issue = models.ForeignKey("db.Issue", on_delete=models.CASCADE, related_name="epic_issues")

    class Meta:
        unique_together = ["epic", "issue", "deleted_at"]
        db_table = "plane_epic_issues"
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.epic.title} - {self.issue.name}"
