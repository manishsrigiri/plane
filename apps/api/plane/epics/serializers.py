from rest_framework import serializers

# Module imports
from plane.api.serializers.base import BaseSerializer
from plane.api.serializers.issue import IssueLiteSerializer

from .models import ProjectEpic, EpicIssue


class ProjectEpicSerializer(BaseSerializer):
    issues_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProjectEpic
        fields = "__all__"
        read_only_fields = ["id", "workspace", "project", "created_at", "updated_at", "created_by", "updated_by"]
        extra_kwargs = {
            "title": {
                "error_messages": {
                    "blank": "Epic title cannot be blank.",
                    "required": "Epic title is required.",
                }
            },
            "description": {
                "required": False,
                "allow_null": True,
                "allow_blank": True,
            },
        }

    def validate_title(self, value):
        title = value.strip()
        if len(title) < 3:
            raise serializers.ValidationError("Epic title must be at least 3 characters long.")
        return title


class EpicIssueSerializer(BaseSerializer):
    epic_detail = ProjectEpicSerializer(source="epic", read_only=True)
    issue_detail = IssueLiteSerializer(source="issue", read_only=True)

    class Meta:
        model = EpicIssue
        fields = "__all__"
        read_only_fields = ["id", "workspace", "project", "created_at", "updated_at", "created_by", "updated_by"]
