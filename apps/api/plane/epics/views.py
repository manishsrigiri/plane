from django.db.models import Count
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

# Module imports
from plane.api.views.base import BaseViewSet
from plane.api.serializers.issue import IssueLiteSerializer

from .models import ProjectEpic, EpicIssue
from .serializers import ProjectEpicSerializer, EpicIssueSerializer


class EpicViewSet(BaseViewSet):
    """CRUD API for epics."""

    model = ProjectEpic
    serializer_class = ProjectEpicSerializer

    def get_queryset(self):
        return self.model.objects.filter(
            project_id=self.kwargs.get("project_id")
        ).annotate(issues_count=Count("epic_issues")).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(
            project_id=self.project_id,
            workspace_id=self.request.workspace.id,
        )

    @action(detail=True, methods=["get"], url_path="issues")
    def issues(self, request, slug, project_id, pk=None):
        epic_issues = EpicIssue.objects.filter(
            epic_id=pk, workspace__slug=slug, project_id=project_id
        ).select_related("issue")
        serializer = EpicIssueSerializer(epic_issues, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"], url_path="add-issue")
    def add_issue(self, request, slug, project_id, pk=None):
        issue_id = request.data.get("issue_id")
        if not issue_id:
            return Response(
                {"error": "issue_id is required"}, status=status.HTTP_400_BAD_REQUEST
            )

        epic_issue, created = EpicIssue.objects.get_or_create(
            epic_id=pk,
            issue_id=issue_id,
            workspace__slug=slug,
            project_id=project_id,
        )

        if not created:
            return Response(
                {"message": "Issue is already linked to this epic"},
                status=status.HTTP_200_OK,
            )

        serializer = EpicIssueSerializer(epic_issue)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
