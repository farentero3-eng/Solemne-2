from datetime import date
from django.core.exceptions import ValidationError
from django.core.validators import MinLengthValidator
from django.db import models


class Client(models.Model):
    """Cliente que contrata proyectos a un freelancer."""
    name = models.CharField('nombre', max_length=120, validators=[MinLengthValidator(2)])
    email = models.EmailField('correo', unique=True)
    company = models.CharField('empresa', max_length=120, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Freelancer(models.Model):
    """Trabajador autónomo responsable de los proyectos."""
    name = models.CharField('nombre', max_length=120, validators=[MinLengthValidator(2)])
    email = models.EmailField('correo', unique=True)
    specialty = models.CharField('especialidad', max_length=120, blank=True)

    def __str__(self):
        return self.name


class Tag(models.Model):
    name = models.CharField(max_length=40, unique=True)

    def __str__(self):
        return self.name


class Project(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDIENTE', 'Pendiente'
        IN_PROGRESS = 'EN_PROGRESO', 'En progreso'
        DELIVERED = 'FINALIZADO', 'Finalizado'
        LATE = 'ATRASADO', 'Atrasado'

    class Priority(models.TextChoices):
        LOW = 'BAJA', 'Baja'
        MEDIUM = 'MEDIA', 'Media'
        HIGH = 'ALTA', 'Alta'

    # Transiciones de estado permitidas (lógica de negocio)
    TRANSITIONS = {
        Status.PENDING: {Status.IN_PROGRESS, Status.LATE},
        Status.IN_PROGRESS: {Status.DELIVERED, Status.LATE, Status.PENDING},
        Status.LATE: {Status.IN_PROGRESS, Status.DELIVERED},
        Status.DELIVERED: {Status.IN_PROGRESS},
    }

    title = models.CharField('nombre', max_length=150, validators=[MinLengthValidator(3)])
    description = models.TextField('descripción', validators=[MinLengthValidator(10)])
    client = models.ForeignKey(Client, on_delete=models.PROTECT, related_name='projects')
    freelancer = models.ForeignKey(Freelancer, on_delete=models.SET_NULL, null=True, blank=True,
                                   related_name='projects')
    tags = models.ManyToManyField(Tag, blank=True, related_name='projects')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    start_date = models.DateField('fecha de inicio')
    due_date = models.DateField('fecha de entrega')
    budget = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['due_date']

    def __str__(self):
        return self.title

    # ---------- Validaciones ----------
    def clean(self):
        if self.start_date and self.due_date and self.due_date < self.start_date:
            raise ValidationError({'due_date': 'La fecha de entrega no puede ser anterior a la de inicio.'})
        if self.budget is not None and self.budget < 0:
            raise ValidationError({'budget': 'El presupuesto no puede ser negativo.'})

    # ---------- Cálculos ----------
    @property
    def progress(self):
        """Porcentaje de entregables entregados."""
        total = self.deliverables.count()
        if not total:
            return 0
        done = self.deliverables.filter(delivered=True).count()
        return round(done * 100 / total)

    @property
    def days_remaining(self):
        return (self.due_date - date.today()).days

    @property
    def is_overdue(self):
        return self.status != self.Status.DELIVERED and self.days_remaining < 0

    @property
    def late_deliverables(self):
        return self.deliverables.filter(delivered=False, due_date__lt=date.today()).count()

    # ---------- Lógica de estados ----------
    def can_transition(self, new_status):
        return new_status == self.status or new_status in self.TRANSITIONS.get(self.status, set())

    def change_status(self, new_status):
        if new_status not in self.Status.values:
            raise ValidationError('Estado inválido.')
        if not self.can_transition(new_status):
            raise ValidationError(
                f'No se puede pasar de {self.get_status_display()} a {self.Status(new_status).label}.')
        if new_status == self.Status.DELIVERED and self.deliverables.filter(delivered=False).exists():
            raise ValidationError('No se puede finalizar: existen entregables pendientes.')
        self.status = new_status
        self.save(update_fields=['status', 'updated_at'])

    def refresh_auto_status(self):
        """Marca como ATRASADO si venció la fecha y no está finalizado."""
        if self.is_overdue and self.status in (self.Status.PENDING, self.Status.IN_PROGRESS):
            self.status = self.Status.LATE
            self.save(update_fields=['status', 'updated_at'])


class Deliverable(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='deliverables')
    title = models.CharField(max_length=150, validators=[MinLengthValidator(3)])
    description = models.TextField(validators=[MinLengthValidator(5)])
    due_date = models.DateField('fecha comprometida')
    file_name = models.CharField('archivo simulado', max_length=200, blank=True)
    delivered = models.BooleanField(default=False)
    delivered_at = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['due_date']

    def __str__(self):
        return self.title

    def clean(self):
        if self.project_id and self.due_date and self.due_date < self.project.start_date:
            raise ValidationError({'due_date': 'La fecha del entregable no puede ser anterior al inicio del proyecto.'})
        if self.project_id and self.project.status == Project.Status.DELIVERED and not self.pk:
            raise ValidationError('No se pueden agregar entregables a un proyecto finalizado.')

    @property
    def is_late(self):
        return not self.delivered and self.due_date < date.today()

    def save(self, *args, **kwargs):
        if self.delivered and not self.delivered_at:
            self.delivered_at = date.today()
        if not self.delivered:
            self.delivered_at = None
        super().save(*args, **kwargs)
        # Un entregable inicia el proyecto si estaba pendiente
        p = self.project
        if p.status == Project.Status.PENDING:
            p.status = Project.Status.IN_PROGRESS
            p.save(update_fields=['status', 'updated_at'])


class Comment(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='comments')
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='comments')
    text = models.TextField(validators=[MinLengthValidator(3)])
    rating = models.PositiveSmallIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def clean(self):
        if self.rating is not None and not 1 <= self.rating <= 5:
            raise ValidationError({'rating': 'La calificación debe estar entre 1 y 5.'})
        if self.project_id and self.client_id and self.project.client_id != self.client_id:
            raise ValidationError({'client': 'Solo el cliente del proyecto puede comentar.'})
