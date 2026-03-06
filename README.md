# TP: API d'Interopérabilité Médicale (FHIR + Django REST Framework)

Ce dépôt contient une implémentation minimale d'une API conforme FHIR pour `Patient` et `Observation`.

Quick start (Windows):

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Endpoints clés:
- Swagger UI: `/api/docs/`
- Patients: `/api/patients/`
- Observations: `/api/observations/`
- JWT token: `/api/token/` and `/api/token/refresh/`

Tests:

```powershell
python manage.py test
```

Fichiers importants:
- `fhir_api/models.py` — modèles `Patient` et `Observation`
- `fhir_api/serializers.py` — sérialiseurs FHIR-compliant
- `fhir_api/views.py` — ViewSets et filtres
- `client_iot.py` — simulateur IoT
