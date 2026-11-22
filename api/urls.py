from django.urls import path
from . import views

urlpatterns = [
    path("csrf", views.csrf, name="csrf"),
    path("me", views.current_user, name="current_user"),
    path("namespaces", views.namespaces, name="namespaces"),
    path(
        "namespaces/<str:namespace_id>",
        views.namespace_detail,
        name="namespace_detail",
    ),
    path(
        "resolver/namespaces/<str:namespace_id>/roles",
        views.namespace_roles,
        name="namespace_roles",
    ),
    path(
        "users/autocomplete",
        views.users_autocomplete,
        name="users_autocomplete",
    ),
    path("namespaces/<str:namespace_id>/resources", views.resources, name="resources"),
    path(
        "namespaces/<str:namespace_id>/resources/<str:pid>",
        views.pid_detail,
        name="api_pid_detail",
    ),
    path(
        "profile/keys",
        views.profile_keys,
        name="profile_keys",
    ),
    path(
        "profile/keys/revoke",
        views.revoke_profile_key,
        name="revoke_profile_key",
    ),
]
