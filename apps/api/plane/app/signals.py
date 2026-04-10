# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

from django.db.models.signals import post_save
from django.dispatch import receiver

from plane.app.issue_hierarchy import sync_issue_hierarchy_record
from plane.db.models import Issue


@receiver(post_save, sender=Issue)
def sync_issue_hierarchy_tables(sender, instance, **kwargs):
    sync_issue_hierarchy_record(instance)
