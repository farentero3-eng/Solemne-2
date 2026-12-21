from django.contrib import admin
from .models import Client, Freelancer, Tag, Project, Deliverable, Comment

admin.site.register([Client, Freelancer, Tag, Deliverable, Comment])


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'client', 'status', 'priority', 'due_date')
    list_filter = ('status', 'priority', 'client')
    search_fields = ('title',)
