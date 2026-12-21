from datetime import date, timedelta
from django.core.exceptions import ValidationError
from django.test import TestCase
from .models import Client, Project, Deliverable


class ProjectLogicTests(TestCase):
    def setUp(self):
        self.c = Client.objects.create(name='Cliente', email='c@c.cl')
        self.p = Project.objects.create(client=self.c, title='Proyecto', description='Descripción larga',
                                        start_date=date.today(), due_date=date.today() + timedelta(days=5))

    def test_progress(self):
        Deliverable.objects.create(project=self.p, title='Uno', description='uno uno', due_date=date.today(), delivered=True)
        Deliverable.objects.create(project=self.p, title='Dos', description='dos dos', due_date=date.today())
        self.assertEqual(self.p.progress, 50)

    def test_invalid_dates(self):
        self.p.due_date = self.p.start_date - timedelta(days=1)
        with self.assertRaises(ValidationError):
            self.p.clean()

    def test_cannot_finish_with_pending(self):
        Deliverable.objects.create(project=self.p, title='Uno', description='uno uno', due_date=date.today())
        self.p.refresh_from_db()
        with self.assertRaises(ValidationError):
            self.p.change_status(Project.Status.DELIVERED)

    def test_invalid_transition(self):
        with self.assertRaises(ValidationError):
            self.p.change_status(Project.Status.DELIVERED)
