from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters import rest_framework as filters
from .models import Patient, Observation
from .models import Patient, Observation
from .serializers import (
    PatientFHIRSerializer,
    ObservationFHIRSerializer,
    PractitionerFHIRSerializer,
    EncounterFHIRSerializer,
    ConditionFHIRSerializer,
    MedicationFHIRSerializer,
    MedicationRequestFHIRSerializer,
    ProcedureFHIRSerializer,
    AllergyIntoleranceFHIRSerializer,
    DiagnosticReportFHIRSerializer,
)
from rest_framework.permissions import IsAuthenticated


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().order_by('-created_at')
    serializer_class = PatientFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['gender', 'family_name']
    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=['get'])
    def observations(self, request, pk=None):
        obs = self.get_object().observations.all()
        if date_from := request.query_params.get('date_from'):
            obs = obs.filter(effective_date__gte=date_from)
        if date_to := request.query_params.get('date_to'):
            obs = obs.filter(effective_date__lte=date_to)
        return Response(ObservationFHIRSerializer(obs, many=True).data)


class ObservationViewSet(viewsets.ModelViewSet):
    queryset = Observation.objects.select_related('patient').all().order_by('-effective_date')
    serializer_class = ObservationFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = {
        'patient': ['exact'],
        'observation_type': ['exact'],
        'effective_date': ['gte', 'lte', 'exact'],
        'value': ['gte', 'lte'],
    }
    permission_classes = [IsAuthenticated]


class PractitionerViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['Practitioner']).Practitioner.objects.all().order_by('-created_at')
    serializer_class = PractitionerFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['family_name']
    permission_classes = [IsAuthenticated]


class EncounterViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['Encounter']).Encounter.objects.select_related('patient').all().order_by('-start')
    serializer_class = EncounterFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient', 'status']
    permission_classes = [IsAuthenticated]


class ConditionViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['Condition']).Condition.objects.select_related('patient').all().order_by('-created_at')
    serializer_class = ConditionFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient', 'clinical_status']
    permission_classes = [IsAuthenticated]


class MedicationViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['Medication']).Medication.objects.all().order_by('-created_at')
    serializer_class = MedicationFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['code']
    permission_classes = [IsAuthenticated]


class MedicationRequestViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['MedicationRequest']).MedicationRequest.objects.select_related('patient','medication').all().order_by('-created_at')
    serializer_class = MedicationRequestFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient', 'status']
    permission_classes = [IsAuthenticated]


class ProcedureViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['Procedure']).Procedure.objects.select_related('patient').all().order_by('-performed_date')
    serializer_class = ProcedureFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient']
    permission_classes = [IsAuthenticated]


class AllergyIntoleranceViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['AllergyIntolerance']).AllergyIntolerance.objects.select_related('patient').all().order_by('-created_at')
    serializer_class = AllergyIntoleranceFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient', 'substance']
    permission_classes = [IsAuthenticated]


class DiagnosticReportViewSet(viewsets.ModelViewSet):
    queryset = __import__('fhir_api.models', fromlist=['DiagnosticReport']).DiagnosticReport.objects.select_related('patient').all().order_by('-issued')
    serializer_class = DiagnosticReportFHIRSerializer
    filter_backends = [filters.DjangoFilterBackend]
    filterset_fields = ['patient', 'status']
    permission_classes = [IsAuthenticated]
