from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

router = DefaultRouter()
router.register(r'patients', views.PatientViewSet)
router.register(r'observations', views.ObservationViewSet)
router.register(r'practitioners', views.PractitionerViewSet)
router.register(r'encounters', views.EncounterViewSet)
router.register(r'conditions', views.ConditionViewSet)
router.register(r'medications', views.MedicationViewSet)
router.register(r'medicationrequests', views.MedicationRequestViewSet)
router.register(r'procedures', views.ProcedureViewSet)
router.register(r'allergyintolerances', views.AllergyIntoleranceViewSet)
router.register(r'diagnosticreports', views.DiagnosticReportViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
