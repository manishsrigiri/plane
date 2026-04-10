# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

from django.utils import timezone

from rest_framework import serializers

from plane.db.models import Epic, Issue, IssueType, Project, UserStory
from plane.db.models.issue_type import ProjectIssueType

EPIC_ISSUE_TYPE_NAME = "Epic"
USER_STORY_ISSUE_TYPE_NAME = "User Story"

EPIC_ISSUE_TYPE_LEVEL = 0
USER_STORY_ISSUE_TYPE_LEVEL = 1


def is_epic_issue_type(issue_type):
    return bool(issue_type and issue_type.is_epic)


def is_user_story_issue_type(issue_type):
    return bool(issue_type and issue_type.name and issue_type.name.casefold() == USER_STORY_ISSUE_TYPE_NAME.casefold())


def is_epic_issue(issue):
    return is_epic_issue_type(getattr(issue, "type", None))


def is_user_story_issue(issue):
    return is_user_story_issue_type(getattr(issue, "type", None))


def _ensure_workspace_issue_type(workspace_id, name, is_epic, level):
    issue_type = IssueType.objects.filter(workspace_id=workspace_id, name__iexact=name).first()

    if issue_type:
        updated_fields = []
        if issue_type.name != name:
            issue_type.name = name
            updated_fields.append("name")
        if issue_type.is_epic != is_epic:
            issue_type.is_epic = is_epic
            updated_fields.append("is_epic")
        if issue_type.level != level:
            issue_type.level = level
            updated_fields.append("level")
        if not issue_type.is_active:
            issue_type.is_active = True
            updated_fields.append("is_active")
        if updated_fields:
            issue_type.save(update_fields=updated_fields)
        return issue_type

    return IssueType.objects.create(
        workspace_id=workspace_id,
        name=name,
        is_epic=is_epic,
        is_default=False,
        is_active=True,
        level=level,
    )


def _ensure_project_issue_type(project, issue_type, level):
    project_issue_type = ProjectIssueType.objects.filter(project_id=project.id, issue_type_id=issue_type.id).first()

    if project_issue_type:
        updated_fields = []
        if project_issue_type.level != level:
            project_issue_type.level = level
            updated_fields.append("level")
        if updated_fields:
            project_issue_type.save(update_fields=updated_fields)
        return project_issue_type

    return ProjectIssueType.objects.create(
        project=project,
        workspace_id=project.workspace_id,
        issue_type=issue_type,
        level=level,
        is_default=False,
    )


def ensure_project_hierarchy_issue_types(project):
    if not isinstance(project, Project):
        project = Project.objects.only("id", "workspace_id").get(pk=project)

    epic_issue_type = _ensure_workspace_issue_type(
        workspace_id=project.workspace_id,
        name=EPIC_ISSUE_TYPE_NAME,
        is_epic=True,
        level=EPIC_ISSUE_TYPE_LEVEL,
    )
    user_story_issue_type = _ensure_workspace_issue_type(
        workspace_id=project.workspace_id,
        name=USER_STORY_ISSUE_TYPE_NAME,
        is_epic=False,
        level=USER_STORY_ISSUE_TYPE_LEVEL,
    )

    _ensure_project_issue_type(project, epic_issue_type, EPIC_ISSUE_TYPE_LEVEL)
    _ensure_project_issue_type(project, user_story_issue_type, USER_STORY_ISSUE_TYPE_LEVEL)

    return {
        "epic": epic_issue_type,
        "user_story": user_story_issue_type,
    }


def get_default_project_issue_type(project_id):
    project_issue_type = (
        ProjectIssueType.objects.filter(project_id=project_id, is_default=True)
        .select_related("issue_type")
        .order_by("level", "created_at")
        .first()
    )

    if project_issue_type:
        return project_issue_type.issue_type

    project_issue_type = (
        ProjectIssueType.objects.filter(project_id=project_id, issue_type__is_epic=False)
        .exclude(issue_type__name__iexact=USER_STORY_ISSUE_TYPE_NAME)
        .select_related("issue_type")
        .order_by("level", "created_at")
        .first()
    )

    return project_issue_type.issue_type if project_issue_type else None


def get_project_epic_issue_type(project_id):
    project = Project.objects.only("id", "workspace_id").get(pk=project_id)
    return ensure_project_hierarchy_issue_types(project)["epic"]


def get_project_user_story_issue_type(project_id):
    project = Project.objects.only("id", "workspace_id").get(pk=project_id)
    return ensure_project_hierarchy_issue_types(project)["user_story"]


def resolve_issue_type(project_id, issue_type=None, parent=None, instance=None, create_epic=False):
    resolved_issue_type = issue_type or getattr(instance, "type", None)

    if create_epic:
        return get_project_epic_issue_type(project_id)

    if resolved_issue_type is None and parent and is_epic_issue(parent):
        return get_project_user_story_issue_type(project_id)

    if resolved_issue_type is None and instance is None:
        return get_default_project_issue_type(project_id)

    return resolved_issue_type


def validate_issue_hierarchy(project_id, issue_type, parent=None, instance=None):
    issue_id = getattr(instance, "id", None)
    child_queryset = Issue.issue_objects.filter(parent_id=issue_id) if issue_id else Issue.issue_objects.none()
    has_children = child_queryset.exists()

    if is_epic_issue_type(issue_type):
        if parent is not None:
            raise serializers.ValidationError("Epic work items cannot have a parent.")

        if child_queryset.exclude(type__name__iexact=USER_STORY_ISSUE_TYPE_NAME).exists():
            raise serializers.ValidationError("An epic can only contain User Stories.")
        return

    if is_user_story_issue_type(issue_type):
        if parent is not None and not is_epic_issue(parent):
            raise serializers.ValidationError("User Stories can only belong to an Epic.")

        if child_queryset.filter(type__is_epic=True).exists() or child_queryset.filter(
            type__name__iexact=USER_STORY_ISSUE_TYPE_NAME
        ).exists():
            raise serializers.ValidationError("A User Story can only contain subtasks.")
        return

    if parent is not None:
        if not is_user_story_issue(parent):
            raise serializers.ValidationError("Subtasks can only belong to a User Story.")
        if has_children:
            raise serializers.ValidationError("Subtasks cannot have child work items.")
        return

    if has_children:
        raise serializers.ValidationError("Only epics and User Stories can have child work items.")


def _ensure_hierarchy_record(model, issue):
    record = model.all_objects.filter(issue_id=issue.id).first()

    if record is None:
        record = model(
            issue=issue,
            project_id=issue.project_id,
            workspace_id=issue.workspace_id,
            created_by_id=issue.created_by_id,
            updated_by_id=issue.updated_by_id,
        )
        record.save(disable_auto_set_user=True)
        return record

    changed = False
    if record.project_id != issue.project_id:
        record.project_id = issue.project_id
        changed = True
    if record.workspace_id != issue.workspace_id:
        record.workspace_id = issue.workspace_id
        changed = True
    if record.created_by_id is None and issue.created_by_id is not None:
        record.created_by_id = issue.created_by_id
        changed = True
    if record.updated_by_id != issue.updated_by_id:
        record.updated_by_id = issue.updated_by_id
        changed = True
    if record.deleted_at is not None:
        record.deleted_at = None
        changed = True

    if changed:
        record.save(disable_auto_set_user=True)

    return record


def _soft_delete_hierarchy_record(model, issue):
    record = model.all_objects.filter(issue_id=issue.id, deleted_at__isnull=True).first()
    if record is None:
        return

    record.deleted_at = issue.deleted_at or timezone.now()
    if issue.updated_by_id is not None:
        record.updated_by_id = issue.updated_by_id
    record.save(disable_auto_set_user=True)


def sync_issue_hierarchy_record(issue):
    if issue is None:
        return

    if issue.deleted_at is not None:
        _soft_delete_hierarchy_record(Epic, issue)
        _soft_delete_hierarchy_record(UserStory, issue)
        return

    if is_epic_issue(issue):
        _ensure_hierarchy_record(Epic, issue)
        _soft_delete_hierarchy_record(UserStory, issue)
        return

    if is_user_story_issue(issue):
        _ensure_hierarchy_record(UserStory, issue)
        _soft_delete_hierarchy_record(Epic, issue)
        return

    _soft_delete_hierarchy_record(Epic, issue)
    _soft_delete_hierarchy_record(UserStory, issue)
