# Configuration Django pour l'API FHIR React Frontend

Cette document explique comment configurer votre Django pour supporter le frontend React.

## 1. Installation de django-cors-headers

```bash
pip install django-cors-headers
```

## 2. Configuration settings.py

Ajoutez `corsheaders` aux INSTALLED_APPS:

```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',  # ← Ajouter ceci
    'django_filters',
    'drf_spectacular',
    'fhir_api',
]
```

Ajoutez le middleware CORS au début de MIDDLEWARE:

```python
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # ← Ajouter cette ligne EN PREMIER
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]
```

Configurez les origines CORS autorisées:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # Vite dev server (alternative)
]

# OU pour accepter tous les origins en développement:
CORS_ALLOW_ALL_ORIGINS = True  # ⚠️ À NE PAS utiliser en production!
```

## 3. Configuration REST Framework

Vérifiez que vous avez la configuration JWT:

```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
}
```

## 4. Installation de simplejwt

```bash
pip install djangorestframework-simplejwt
```

## 5. Configuration JWT

Ajoutez à votre settings.py:

```python
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'ROTATE_REFRESH_TOKENS': False,
    'BLACKLIST_AFTER_ROTATION': False,
    'UPDATE_LAST_LOGIN': False,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUDIENCE': None,
    'ISSUER': None,
    'JTI_CLAIM': 'jti',
    'TOKEN_TYPE_CLAIM': 'token_type',
    'JTI_CLAIM': 'jti',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'USER_AUTHENTICATION_RULE': 'rest_framework_simplejwt.authentication.default_user_authentication_rule',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_USER_CLASS': 'rest_framework_simplejwt.models.TokenUser',
    'JTI_CLAIM': 'jti',
    'TOKEN_OBTAIN_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenObtainPairSerializer',
    'TOKEN_REFRESH_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenRefreshSerializer',
    'TOKEN_VERIFY_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenVerifySerializer',
    'TOKEN_BLACKLIST_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenBlacklistSerializer',
    'SLIDING_TOKEN_OBTAIN_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenObtainSlidingSerializer',
    'SLIDING_TOKEN_REFRESH_SERIALIZER': 'rest_framework_simplejwt.serializers.TokenRefreshSlidingSerializer',
}
```

## 6. Configuration des URLs

Votre config/urls.py doit contenir:

```python
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from fhir_api.views import PatientViewSet, ObservationViewSet, PractitionerViewSet

router = DefaultRouter()
router.register(r'patients', PatientViewSet)
router.register(r'observations', ObservationViewSet)
router.register(r'practitioners', PractitionerViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    
    # Endpoints JWT
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
```

## 7. Format de réponse des Serializers FHIR

Vérifiez que vos serializers retournent le format FHIR correct:

```python
# fhir_api/serializers.py

from rest_framework import serializers
from .models import Patient, Observation

class PatientFHIRSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    birthDate = serializers.DateField(source='birth_date')
    identifier = serializers.CharField(source='identifier')

    class Meta:
        model = Patient
        fields = ['id', 'identifier', 'name', 'gender', 'birthDate']

    def get_name(self, obj):
        return [
            {
                'family': obj.family_name,
                'given': [obj.given_name]
            }
        ]

class ObservationFHIRSerializer(serializers.ModelSerializer):
    effective_date = serializers.DateTimeField(source='effective_date')
    
    class Meta:
        model = Observation
        fields = ['id', 'patient', 'observation_type', 'value', 'unit', 'effective_date']
```

## 8. Test de l'API

Testez l'endpoint login:

```bash
curl -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

Réponse attendue:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

Testez une requête protégée:

```bash
curl http://127.0.0.1:8000/api/patients/ \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
```

## 9. Migration et Données

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Créez des patients de test via l'admin Django:
- http://127.0.0.1:8000/admin/

## 10. Démarrage concurrent

Dans deux terminaux séparés:

### Terminal 1 - Backend Django
```bash
python manage.py runserver
# Django tourne sur http://127.0.0.1:8000
```

### Terminal 2 - Frontend React
```bash
cd frontend
npm install
npm run dev
# React tourne sur http://localhost:3000
```

## ✅ Checklist de configuration

- [ ] django-cors-headers installé
- [ ] CORS configuré dans MIDDLEWARE
- [ ] djangorestframework-simplejwt installé
- [ ] JWT configuré dans REST_FRAMEWORK
- [ ] SIMPLE_JWT configuré
- [ ] Endpoints `/api/auth/login/` et `/api/auth/refresh/` disponibles
- [ ] Patients accessibles à `/api/patients/`
- [ ] Observations accessibles à `/api/observations/`
- [ ] Serializers retournent le bon format FHIR
- [ ] Tests d'authentification réussis
- [ ] Frontend et backend tournent sur ports différents

## 🚀 Dépannage

### Erreur CORS
→ Vérifiez que `corsheaders` est au début de MIDDLEWARE

### Erreur 401 Unauthorized
→ Vérifiez que le token est envoyé dans l'header: `Authorization: Bearer <token>`

### Données FHIR mal formatées
→ Vérifiez que les serializers retournent `name` en array avec `family` et `given`

### Token non accepté
→ Vérifiez la configuration SIMPLE_JWT et que le SECRET_KEY est correct
