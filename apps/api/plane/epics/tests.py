from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from plane.db.models import Workspace, Project, Issue
from .models import ProjectEpic, EpicIssue

User = get_user_model()


class EpicAPITestCase(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="testuser@example.com",
            username="testuser",
            password="password",
        )
        self.workspace = Workspace.objects.create(name="Test Workspace", slug="test", owner=self.user)
        self.project = Project.objects.create(name="Test Project", identifier="TEST", workspace=self.workspace, project_lead=self.user)
        self.client.force_authenticate(user=self.user)
        
        # We need to set the workspace and project in the request context for BaseViewSet
        self.client.defaults['HTTP_X_WORKSPACE_ID'] = str(self.workspace.id)
        
        self.epic_data = {
            "title": "Test Epic",
            "description": "This is a test epic",
            "status": ProjectEpic.Status.TODO,
            "project": self.project,
            "workspace": self.workspace,
        }
        self.epic = ProjectEpic.objects.create(**self.epic_data)
        self.list_url = reverse("epic-list", kwargs={"slug": self.workspace.slug, "project_id": self.project.id})

    def _response_items(self, response):
        return response.data["results"] if isinstance(response.data, dict) else response.data

    def test_create_epic(self):
        data = {
            "title": "New Epic",
            "description": "Another test",
            "status": Epic.Status.IN_PROGRESS,
        }
        response = self.client.post(self.list_url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Epic.objects.count(), 2)
        self.assertEqual(Epic.objects.get(id=response.data["id"]).title, "New Epic")

    def test_get_epics(self):
        response = self.client.get(self.list_url, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(self._response_items(response)["results"]), 1)

    def test_update_epic(self):
        url = reverse("epic-detail", kwargs={"slug": self.workspace.slug, "project_id": self.project.id, "pk": self.epic.id})
        data = {"title": "Updated Title"}
        response = self.client.patch(url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(Epic.objects.get(id=self.epic.id).title, "Updated Title")

    def test_delete_epic(self):
        url = reverse("epic-detail", kwargs={"slug": self.workspace.slug, "project_id": self.project.id, "pk": self.epic.id})
        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Epic.objects.count(), 0)

    def test_add_issue_to_epic(self):
        issue = Issue.objects.create(name="Test Issue", project=self.project, workspace=self.workspace)
        url = reverse("epic-add-issue", kwargs={"slug": self.workspace.slug, "project_id": self.project.id, "pk": self.epic.id})
        data = {"issue_id": str(issue.id)}
        response = self.client.post(url, data, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(EpicIssue.objects.count(), 1)
        self.assertEqual(EpicIssue.objects.first().issue_id, issue.id)

    def test_get_epic_issues(self):
        issue = Issue.objects.create(name="Test Issue", project=self.project, workspace=self.workspace)
        EpicIssue.objects.create(epic=self.epic, issue=issue, project=self.project, workspace=self.workspace)
        
        url = reverse("epic-issues", kwargs={"slug": self.workspace.slug, "project_id": self.project.id, "pk": self.epic.id})
        response = self.client.get(url, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["issue_detail"]["id"], str(issue.id))
