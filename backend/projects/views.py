from datetime import date, timedelta
from django.core.exceptions import ValidationError
from django.db.models import Q, Count
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from .models import Client, Freelancer, Tag, Project, Deliverable, Comment
from .serializers import (ClientSerializer, FreelancerSerializer, TagSerializer,
                          ProjectSerializer, DeliverableSerializer, CommentSerializer)


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer


class FreelancerViewSet(viewsets.ModelViewSet):
    queryset = Freelancer.objects.all()
    serializer_class = FreelancerSerializer


class TagViewSet(viewsets.ModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer


def refresh_all():
    for p in Project.objects.exclude(status=Project.Status.DELIVERED).filter(due_date__lt=date.today()):
        p.refresh_auto_status()


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        refresh_all()
        qs = Project.objects.select_related('client', 'freelancer').prefetch_related('deliverables', 'comments', 'tags')
        p = self.request.query_params
        if p.get('client'):
            qs = qs.filter(client_id=p['client'])
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('priority'):
            qs = qs.filter(priority=p['priority'])
        if p.get('search'):
            s = p['search']
            qs = qs.filter(Q(title__icontains=s) | Q(description__icontains=s) |
                           Q(deliverables__title__icontains=s)).distinct()
        return qs

    @action(detail=True, methods=['post'], url_path='change-status')
    def change_status(self, request, pk=None):
        project = self.get_object()
        try:
            project.change_status(request.data.get('status'))
        except ValidationError as e:
            return Response({'detail': e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
        return Response(self.get_serializer(project).data)


class DeliverableViewSet(viewsets.ModelViewSet):
    serializer_class = DeliverableSerializer

    def get_queryset(self):
        qs = Deliverable.objects.select_related('project')
        if self.request.query_params.get('project'):
            qs = qs.filter(project_id=self.request.query_params['project'])
        return qs

    @action(detail=True, methods=['post'])
    def toggle(self, request, pk=None):
        d = self.get_object()
        d.delivered = not d.delivered
        d.save()
        return Response(self.get_serializer(d).data)


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer

    def get_queryset(self):
        qs = Comment.objects.select_related('client')
        if self.request.query_params.get('project'):
            qs = qs.filter(project_id=self.request.query_params['project'])
        return qs


@api_view(['GET'])
def dashboard(request):
    refresh_all()
    projects = list(Project.objects.prefetch_related('deliverables'))
    by_status = {s.value: 0 for s in Project.Status}
    by_priority = {p.value: 0 for p in Project.Priority}
    for p in projects:
        by_status[p.status] += 1
        by_priority[p.priority] += 1
    total_d = Deliverable.objects.count()
    done_d = Deliverable.objects.filter(delivered=True).count()
    avg = round(sum(p.progress for p in projects) / len(projects)) if projects else 0
    by_client = list(Client.objects.annotate(total=Count('projects')).values('name', 'total'))
    return Response({
        'total_projects': len(projects),
        'by_status': by_status,
        'by_priority': by_priority,
        'by_client': by_client,
        'deliverables_total': total_d,
        'deliverables_done': done_d,
        'average_progress': avg,
        'progress_by_project': [{'title': p.title, 'progress': p.progress} for p in projects],
    })


@api_view(['GET'])
def notifications(request):
    refresh_all()
    today = date.today()
    items = []
    for d in Deliverable.objects.select_related('project').filter(delivered=False, due_date__lt=today):
        items.append({'type': 'danger', 'project': d.project_id,
                      'message': f'Entregable "{d.title}" de "{d.project.title}" atrasado {(today - d.due_date).days} día(s)'})
    for d in Deliverable.objects.select_related('project').filter(delivered=False, due_date__gte=today,
                                                                   due_date__lte=today + timedelta(days=3)):
        items.append({'type': 'warning', 'project': d.project_id,
                      'message': f'Entregable "{d.title}" vence en {(d.due_date - today).days} día(s)'})
    for p in Project.objects.filter(status=Project.Status.LATE):
        items.append({'type': 'danger', 'project': p.id,
                      'message': f'Proyecto "{p.title}" atrasado (venció el {p.due_date:%d-%m-%Y})'})
    return Response(items)
