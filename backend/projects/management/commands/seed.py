from datetime import date, timedelta
from django.core.management.base import BaseCommand
from projects.models import Client, Freelancer, Tag, Project, Deliverable, Comment


class Command(BaseCommand):
    help = 'Carga datos de ejemplo para FreeWorks'

    def handle(self, *args, **kwargs):
        if Project.objects.exists():
            self.stdout.write('Ya existen datos, no se cargan.')
            return
        t = date.today()
        d = lambda n: t + timedelta(days=n)
        c1 = Client.objects.create(name='Andrea Muñoz', email='andrea@pymeverde.cl', company='Pyme Verde')
        c2 = Client.objects.create(name='Carlos Rojas', email='carlos@talcatech.cl', company='Talca Tech')
        c3 = Client.objects.create(name='Valentina Soto', email='vsoto@cafemaule.cl', company='Café del Maule')
        f = Freelancer.objects.create(name='Diego Villanueva', email='diego@freeworks.cl', specialty='Desarrollo web')
        web, dis, mkt = [Tag.objects.create(name=n) for n in ('Web', 'Diseño', 'Marketing')]
        data = [
            (c1, 'Tienda online Pyme Verde', 'Desarrollo de tienda e-commerce con catálogo y pagos.', 'ALTA', d(-30), d(20), 1500000, [web],
             [('Maqueta inicial', d(-20), True, 'maqueta_v1.fig'), ('Catálogo de productos', d(-2), False, 'catalogo.zip'), ('Pasarela de pago', d(10), False, '')]),
            (c2, 'Landing Talca Tech', 'Página de aterrizaje para el lanzamiento de un producto SaaS.', 'MEDIA', d(-40), d(-5), 600000, [web, mkt],
             [('Diseño landing', d(-30), True, 'landing.pdf'), ('Formulario de contacto', d(-10), False, 'form.html')]),
            (c3, 'Identidad visual Café del Maule', 'Logo, paleta de colores y manual de marca para cafetería.', 'BAJA', d(-60), d(-10), 400000, [dis],
             [('Propuestas de logo', d(-50), True, 'logos.pdf'), ('Manual de marca', d(-15), True, 'manual.pdf')]),
            (c1, 'Campaña redes sociales', 'Planificación y diseño de contenido para Instagram durante un mes.', 'MEDIA', d(2), d(40), 350000, [mkt, dis], []),
            (c2, 'Dashboard interno Talca Tech', 'Panel de métricas internas con gráficos y reportes exportables.', 'ALTA', d(-10), d(30), 1200000, [web],
             [('Requerimientos', d(-5), True, 'requerimientos.docx'), ('Prototipo', d(2), False, 'prototipo.fig')]),
        ]
        for client, title, desc, prio, s, due, budget, tags, dels in data:
            p = Project.objects.create(client=client, freelancer=f, title=title, description=desc, priority=prio,
                                       start_date=s, due_date=due, budget=budget,
                                       status=Project.Status.IN_PROGRESS if s <= t else Project.Status.PENDING)
            p.tags.set(tags)
            for dt, ddue, done, fn in dels:
                Deliverable.objects.create(project=p, title=dt, description=f'Entrega: {dt.lower()}.',
                                           due_date=ddue, delivered=done, file_name=fn)
            if all(x[2] for x in dels) and dels:
                p.status = Project.Status.DELIVERED
                p.save()
            Comment.objects.create(project=p, client=client, text='Buen avance, sigamos así.', rating=5)
        self.stdout.write(self.style.SUCCESS('Datos de ejemplo cargados.'))
