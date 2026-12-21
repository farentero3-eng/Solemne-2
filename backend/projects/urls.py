from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('clients', views.ClientViewSet)
router.register('freelancers', views.FreelancerViewSet)
router.register('tags', views.TagViewSet)
router.register('projects', views.ProjectViewSet, basename='project')
router.register('deliverables', views.DeliverableViewSet, basename='deliverable')
router.register('comments', views.CommentViewSet, basename='comment')

urlpatterns = [
    path('dashboard/', views.dashboard),
    path('notifications/', views.notifications),
    path('', include(router.urls)),
]
