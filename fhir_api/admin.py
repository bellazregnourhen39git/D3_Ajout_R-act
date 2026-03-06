from django.contrib import admin
from .models import (
    Patient,
    Observation,
    Practitioner,
    Encounter,
    Condition,
    Medication,
    MedicationRequest,
    Procedure,
    AllergyIntolerance,
    DiagnosticReport,
)


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ('id', 'family_name', 'given_name', 'gender', 'birth_date')
    search_fields = ('family_name', 'given_name')


@admin.register(Observation)
class ObservationAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'observation_type', 'value', 'unit', 'effective_date')
    list_filter = ('observation_type',)


@admin.register(Practitioner)
class PractitionerAdmin(admin.ModelAdmin):
    list_display = ('id', 'family_name', 'given_name', 'created_at')
    search_fields = ('family_name', 'given_name')


@admin.register(Encounter)
class EncounterAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'status', 'start', 'end')
    list_filter = ('status',)


@admin.register(Condition)
class ConditionAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'code', 'clinical_status', 'onset_date')
    list_filter = ('clinical_status',)


@admin.register(Medication)
class MedicationAdmin(admin.ModelAdmin):
    list_display = ('id', 'code', 'form', 'manufacturer')
    search_fields = ('code',)


@admin.register(MedicationRequest)
class MedicationRequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'medication', 'status', 'authored_on')
    list_filter = ('status',)


@admin.register(Procedure)
class ProcedureAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'code', 'performed_date')
    search_fields = ('code',)


@admin.register(AllergyIntolerance)
class AllergyIntoleranceAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'substance', 'criticality')
    search_fields = ('substance',)


@admin.register(DiagnosticReport)
class DiagnosticReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'status', 'issued')
    list_filter = ('status',)
