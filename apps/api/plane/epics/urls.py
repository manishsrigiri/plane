from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import EpicViewSet

router = DefaultRouter()
router.register(r"epics", EpicViewSet, basename="epic")

urlpatterns = [
    path("workspaces/<str:slug>/projects/<uuid:project_id>/", include(router.urls)),
]
