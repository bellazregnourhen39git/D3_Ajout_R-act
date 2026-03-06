from rest_framework import serializers
from .models import Patient, Observation
from fhir.resources.patient import Patient as FHIRPatient
from fhir.resources.observation import Observation as FHIRObservation
from fhir.resources.practitioner import Practitioner as FHIRPractitioner
from fhir.resources.encounter import Encounter as FHIREncounter
from fhir.resources.condition import Condition as FHIRCondition
from fhir.resources.medicationrequest import MedicationRequest as FHIRMedicationRequest
from fhir.resources.medication import Medication as FHIRMedication
from fhir.resources.procedure import Procedure as FHIRProcedure
from fhir.resources.allergyintolerance import AllergyIntolerance as FHIRAllergyIntolerance
from fhir.resources.diagnosticreport import DiagnosticReport as FHIRDiagnosticReport
from rest_framework.exceptions import ValidationError


def validate_fhir_resource(data, resource_type='Patient'):
    try:
        mapping = {
            'Patient': FHIRPatient,
            'Observation': FHIRObservation,
            'Practitioner': FHIRPractitioner,
            'Encounter': FHIREncounter,
            'Condition': FHIRCondition,
            'MedicationRequest': FHIRMedicationRequest,
            'Medication': FHIRMedication,
            'Procedure': FHIRProcedure,
            'AllergyIntolerance': FHIRAllergyIntolerance,
            'DiagnosticReport': FHIRDiagnosticReport,
        }
        klass = mapping.get(resource_type)
        if klass is None:
            raise ValueError(f"Unsupported FHIR resource type: {resource_type}")
        klass(**data)
        return True
    except Exception as e:
        raise ValidationError({"fhir_validation": str(e)})


class PatientFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'identifier', 'family_name', 'given_name', 'gender', 'birth_date', 'created_at', 'updated_at']

    def to_representation(self, instance):
        fhir_data = {
            "resourceType": "Patient",
            "id": str(instance.id),
            "identifier": [{"system": "https://hopital.fr/identifiers", "value": str(instance.identifier)}],
            "name": [{"family": instance.family_name, "given": [instance.given_name]}],
            "gender": instance.gender,
            "birthDate": instance.birth_date.isoformat(),
            "meta": {"lastUpdated": instance.updated_at.isoformat()}
        }
        try:
            validate_fhir_resource(fhir_data, resource_type='Patient')
            return FHIRPatient(**fhir_data).dict()
        except Exception:
            return fhir_data

    def to_internal_value(self, data):
        if data.get('resourceType') != 'Patient':
            raise serializers.ValidationError({"resourceType": "Doit être 'Patient'"})
        internal_data = {
            'identifier': data.get('identifier', [{}])[0].get('value') if data.get('identifier') else None,
            'family_name': data.get('name', [{}])[0].get('family') if data.get('name') else None,
            'given_name': data.get('name', [{}])[0].get('given', [None])[0] if data.get('name') else None,
            'gender': data.get('gender'),
            'birth_date': data.get('birthDate')
        }
        return super().to_internal_value(internal_data)


class ObservationFHIRSerializer(serializers.ModelSerializer):
    patient_id = serializers.PrimaryKeyRelatedField(queryset=Patient.objects.all(), source='patient', write_only=True)

    class Meta:
        model = Observation
        fields = ['id', 'patient_id', 'observation_type', 'value', 'unit', 'effective_date', 'created_at']

    def to_representation(self, instance):
        loinc = {
            'blood-pressure': '85354-9',
            'heart-rate': '8867-4',
            'temperature': '8310-5',
            'weight': '29463-7',
            'height': '8302-2'
        }
        return {
            "resourceType": "Observation",
            "id": str(instance.id),
            "status": "final",
            "code": {"coding": [{"system": "http://loinc.org", "code": loinc.get(instance.observation_type, 'unknown'), "display": instance.get_observation_type_display()}]},
            "subject": {"reference": f"Patient/{instance.patient.id}", "display": f"{instance.patient.family_name} {instance.patient.given_name}"},
            "effectiveDateTime": instance.effective_date.isoformat(),
            "valueQuantity": {"value": float(instance.value), "unit": instance.unit, "system": "http://unitsofmeasure.org", "code": instance.unit},
            "issued": instance.created_at.isoformat()
        }


class PractitionerFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['Practitioner']).Practitioner
        fields = ['id', 'identifier', 'family_name', 'given_name', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'Practitioner',
            'id': str(instance.id),
            'name': [{'family': instance.family_name, 'given': [instance.given_name]}],
            'identifier': [{'value': str(instance.identifier)}],
            'meta': {'lastUpdated': instance.created_at.isoformat()}
        }
        try:
            validate_fhir_resource(data, resource_type='Practitioner')
            return FHIRPractitioner(**data).dict()
        except Exception:
            return data


class EncounterFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['Encounter']).Encounter
        fields = ['id', 'patient', 'status', 'start', 'end', 'reason', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'Encounter',
            'id': str(instance.id),
            'status': instance.status,
            'subject': {'reference': f'Patient/{instance.patient.id}'},
            'period': {'start': instance.start.isoformat(), 'end': instance.end.isoformat() if instance.end else None},
            'reason': [{'text': instance.reason}] if instance.reason else [],
        }
        try:
            validate_fhir_resource(data, resource_type='Encounter')
            return FHIREncounter(**data).dict()
        except Exception:
            return data


class ConditionFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['Condition']).Condition
        fields = ['id', 'patient', 'code', 'clinical_status', 'onset_date', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'Condition',
            'id': str(instance.id),
            'subject': {'reference': f'Patient/{instance.patient.id}'},
            'code': {'text': instance.code},
            'clinicalStatus': {'text': instance.clinical_status},
            'onsetDate': instance.onset_date.isoformat() if instance.onset_date else None,
        }
        try:
            validate_fhir_resource(data, resource_type='Condition')
            return FHIRCondition(**data).dict()
        except Exception:
            return data


class MedicationFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['Medication']).Medication
        fields = ['id', 'code', 'form', 'manufacturer', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'Medication',
            'id': str(instance.id),
            'code': {'text': instance.code},
            'form': {'text': instance.form} if instance.form else None,
        }
        try:
            validate_fhir_resource(data, resource_type='Medication')
            return FHIRMedication(**data).dict()
        except Exception:
            return data


class MedicationRequestFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['MedicationRequest']).MedicationRequest
        fields = ['id', 'patient', 'medication', 'status', 'intent', 'authored_on', 'dosage', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'MedicationRequest',
            'id': str(instance.id),
            'subject': {'reference': f'Patient/{instance.patient.id}'},
            'medicationReference': {'display': str(instance.medication) if instance.medication else None},
            'status': instance.status,
            'intent': instance.intent,
            'authoredOn': instance.authored_on.isoformat() if instance.authored_on else None,
        }
        try:
            validate_fhir_resource(data, resource_type='MedicationRequest')
            return FHIRMedicationRequest(**data).dict()
        except Exception:
            return data


class ProcedureFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['Procedure']).Procedure
        fields = ['id', 'patient', 'code', 'performed_date', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'Procedure',
            'id': str(instance.id),
            'subject': {'reference': f'Patient/{instance.patient.id}'},
            'code': {'text': instance.code},
            'performedDateTime': instance.performed_date.isoformat(),
        }
        try:
            validate_fhir_resource(data, resource_type='Procedure')
            return FHIRProcedure(**data).dict()
        except Exception:
            return data


class AllergyIntoleranceFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['AllergyIntolerance']).AllergyIntolerance
        fields = ['id', 'patient', 'substance', 'criticality', 'type', 'category', 'recorded_date', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'AllergyIntolerance',
            'id': str(instance.id),
            'patient': {'reference': f'Patient/{instance.patient.id}'},
            'substance': {'text': instance.substance},
            'recordedDate': instance.recorded_date.isoformat() if instance.recorded_date else None,
        }
        try:
            validate_fhir_resource(data, resource_type='AllergyIntolerance')
            return FHIRAllergyIntolerance(**data).dict()
        except Exception:
            return data


class DiagnosticReportFHIRSerializer(serializers.ModelSerializer):
    class Meta:
        model = __import__('fhir_api.models', fromlist=['DiagnosticReport']).DiagnosticReport
        fields = ['id', 'patient', 'status', 'code', 'issued', 'result', 'created_at']

    def to_representation(self, instance):
        data = {
            'resourceType': 'DiagnosticReport',
            'id': str(instance.id),
            'status': instance.status,
            'code': {'text': instance.code},
            'subject': {'reference': f'Patient/{instance.patient.id}'},
            'issued': instance.issued.isoformat() if instance.issued else None,
            'result': [{'display': instance.result}] if instance.result else [],
        }
        try:
            validate_fhir_resource(data, resource_type='DiagnosticReport')
            return FHIRDiagnosticReport(**data).dict()
        except Exception:
            return data
