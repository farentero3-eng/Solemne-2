from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import Client, Freelancer, Tag, Project, Deliverable, Comment


class FullCleanMixin:
    """Ejecuta las validaciones del modelo (clean) desde la API."""
    def validate(self, attrs):
        attrs = super().validate(attrs)
        m2m = {k: attrs[k] for k in list(attrs) if k == 'tags'}
        data = {k: v for k, v in attrs.items() if k not in m2m}
        instance = self.instance or self.Meta.model()
        for k, v in data.items():
            setattr(instance, k, v)
        try:
            instance.clean()
        except DjangoValidationError as e:
            raise serializers.ValidationError(e.message_dict if hasattr(e, 'error_dict') else e.messages)
        return attrs


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'


class FreelancerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Freelancer
        fields = '__all__'


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = '__all__'


class DeliverableSerializer(FullCleanMixin, serializers.ModelSerializer):
    is_late = serializers.BooleanField(read_only=True)
    project_title = serializers.CharField(source='project.title', read_only=True)

    class Meta:
        model = Deliverable
        fields = '__all__'
        read_only_fields = ['delivered_at']


class CommentSerializer(FullCleanMixin, serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.name', read_only=True)

    class Meta:
        model = Comment
        fields = '__all__'


class ProjectSerializer(FullCleanMixin, serializers.ModelSerializer):
    progress = serializers.IntegerField(read_only=True)
    days_remaining = serializers.IntegerField(read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    late_deliverables = serializers.IntegerField(read_only=True)
    client_name = serializers.CharField(source='client.name', read_only=True)
    freelancer_name = serializers.CharField(source='freelancer.name', read_only=True, default=None)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    deliverables = DeliverableSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    allowed_transitions = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ['status']

    def get_allowed_transitions(self, obj):
        return sorted(obj.TRANSITIONS.get(obj.status, set()))
