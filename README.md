# FreeWorks — Panel de control para freelancers (MVP)

Panel web para que los trabajadores autónomos de **FreeWorks** gestionen sus proyectos, entregables y comentarios de clientes.
Desarrollado con **Angular 19** (frontend) y **Django 5 + Django REST Framework** (backend), contenerizado con **Docker**.

## Funcionalidades

- Listado de proyectos activos, pendientes, entregados y atrasados (vista tarjetas o tabla).
- Formulario validado para crear y editar proyectos (campos obligatorios, mínimo de caracteres, rango de fechas).
- Entregables con fecha, descripción y archivo simulado (se registra solo el nombre del archivo).
- Cálculo automático del progreso (% de entregables entregados).
- Estados: Pendiente, En progreso, Finalizado y Atrasado, con transiciones controladas y cambio manual.
- Comentarios del cliente con calificación de 1 a 5.
- Tablero con resumen visual: tarjetas de estadísticas y gráficos (estado, prioridad, cliente y progreso).
- Filtros por cliente, estado y prioridad, y búsqueda por nombre de proyecto o entregable.
- Notificaciones de entregas atrasadas y próximas a vencer (campana y banner).
- Diseño responsivo para escritorio y móvil.

## Arquitectura

```
freeworks/
├── backend/                 # Django + DRF
│   ├── config/              # settings y urls
│   └── projects/            # app: modelos, serializers, vistas, tests, comando seed
├── frontend/                # Angular
│   └── src/app/
│       ├── core/            # modelos TypeScript y servicios (API, notificaciones)
│       ├── shared/          # componentes reutilizables (badges, progreso, gráficos, alertas)
│       └── features/
│           ├── dashboard/   # tablero
│           └── projects/    # listado, tarjeta, formulario, detalle, entregables, comentarios
└── docker-compose.yml
```

### Modelos y relaciones

| Modelo | Relaciones |
|---|---|
| `Client` | 1:N con `Project` y `Comment` |
| `Freelancer` | 1:N con `Project` (responsable) |
| `Tag` | N:M con `Project` |
| `Project` | FK a `Client` y `Freelancer`; 1:N con `Deliverable` y `Comment` |
| `Deliverable` | FK a `Project` |
| `Comment` | FK a `Project` y `Client` |

### Lógica de negocio (backend)

- `Project.progress`, `days_remaining`, `is_overdue` y `late_deliverables`: cálculos del proyecto.
- `Project.clean()`: la fecha de entrega no puede ser anterior al inicio; el presupuesto no puede ser negativo.
- `Project.change_status()`: valida transiciones permitidas y bloquea "Finalizado" si hay entregables pendientes.
- `Project.refresh_auto_status()`: marca como "Atrasado" los proyectos vencidos.
- Un entregable nuevo pasa el proyecto de "Pendiente" a "En progreso"; no se agregan entregables a proyectos finalizados.
- Los comentarios solo pueden ser del cliente del proyecto y la calificación debe estar entre 1 y 5.

### API REST principal

| Método | Ruta | Descripción |
|---|---|---|
| GET/POST | `/api/projects/?client=&status=&priority=&search=` | Listar (con filtros) y crear |
| GET/PUT/DELETE | `/api/projects/{id}/` | Detalle, editar y eliminar |
| POST | `/api/projects/{id}/change-status/` | Cambiar estado `{ "status": "FINALIZADO" }` |
| GET/POST | `/api/deliverables/` | Entregables |
| POST | `/api/deliverables/{id}/toggle/` | Marcar o desmarcar como entregado |
| GET/POST | `/api/comments/` | Comentarios del cliente |
| GET | `/api/dashboard/` | Estadísticas del tablero |
| GET | `/api/notifications/` | Alertas de entregas atrasadas o próximas |

## Ejecución local

Requisitos: Python 3.11+ y Node.js 20+.

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed           # datos de ejemplo
python manage.py runserver      # http://localhost:8000/api/
```

Opcional: `python manage.py createsuperuser` para entrar a `/admin/` y `python manage.py test` para correr las pruebas.

### Frontend

```bash
cd frontend
npm install
npm start                       # http://localhost:4200
```

El servidor de desarrollo redirige `/api` hacia `http://localhost:8000` mediante `proxy.conf.json`.

## Ejecución con Docker

Requisitos: Docker y Docker Compose.

```bash
docker compose up --build
```

- Frontend: http://localhost:4200
- API: http://localhost:8000/api/

El `Dockerfile` del frontend compila Angular en una etapa Node y lo sirve con Nginx, que además redirige `/api` al backend.
El `Dockerfile` del backend instala dependencias, aplica migraciones, carga los datos de ejemplo y sirve Django con Gunicorn.
La base SQLite se guarda en el volumen `db_data`, por lo que los datos se conservan al recrear los contenedores.

Para detener: `docker compose down` (agrega `-v` para borrar también los datos).

## Flujo de trabajo Git

Se trabajó con ramas `feature/*` integradas a `main` mediante merge:

- `feature/backend-models`, `feature/backend-api`, `feature/frontend-base`, `feature/dashboard`,
  `feature/projects-module`, `feature/docker`, `feature/docs`.

## Autor

Diego Villanueva Úbeda
