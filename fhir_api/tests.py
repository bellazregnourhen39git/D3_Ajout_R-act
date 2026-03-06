from django.test import TestCase
from rest_framework.test import APIClient
from django.urls import reverse
from .models import Patient, Observation
import datetime


class APITest(TestCase):
    """Tests API CRUD, filtering and FHIR validation.

    Each test is annotated inline to explain intent and expected behavior.
    """

    def setUp(self):
        self.client = APIClient()
        # create a superuser for authentication and obtain JWT access token
        from django.contrib.auth import get_user_model
        User = get_user_model()
        self.user = User.objects.create_superuser('admin', 'admin@example.com', 'pass')
        resp = self.client.post('/api/token/', {'username': 'admin', 'password': 'pass'}, format='json')
        self.assertEqual(resp.status_code, 200)
        self.token = resp.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token}')

    def test_patient_crud_filter_and_fhir_conformity(self):
        """Create a Patient using FHIR payload, assert CRUD and filtering.

        Steps:
        - POST /api/patients/ with valid FHIR Patient payload -> 201/200
        - GET /api/patients/ -> list contains created patient
        - GET detail -> returns patient with FHIR structure
        - Filter by gender and family_name
        - PATCH the patient and verify update
        - DELETE the patient and verify 204/200
        """

        # Valid FHIR Patient payload
        payload = {
            'resourceType': 'Patient',
            'name': [{'family': 'Doe', 'given': ['John']}],
            'gender': 'male',
            'birthDate': '1980-01-01',
            'identifier': [{'system': 'https://hopital.fr/identifiers', 'value': '1111-2222'}]
        }

        # Create
        resp = self.client.post('/api/patients/', payload, format='json')
        self.assertIn(resp.status_code, (200, 201))
        created = resp.data
        patient_id = created.get('id') or created.get('resourceType') and None

        # List
        resp = self.client.get('/api/patients/')
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(any(p.get('name', [{}])[0].get('family') == 'Doe' for p in resp.data))

        # Detail
        # router registers patients under /api/patients/{pk}/; ensure we can fetch detail
        detail_resp = self.client.get(f'/api/patients/{created.get("id")}/')
        self.assertEqual(detail_resp.status_code, 200)
        self.assertEqual(detail_resp.data.get('resourceType'), 'Patient')

        # Filtering by gender
        resp = self.client.get('/api/patients/?gender=male')
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(len(resp.data) >= 1)

        # Filtering by family_name should include 'Doe'
        resp = self.client.get('/api/patients/?family_name=Doe')
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(any(p.get('name', [{}])[0].get('family') == 'Doe' for p in resp.data))

        # Update (partial)
        patch_payload = {'name': [{'family': 'Doe', 'given': ['Johnny']}], 'resourceType': 'Patient'}
        resp = self.client.patch(f'/api/patients/{created.get("id")}/', patch_payload, format='json')
        self.assertIn(resp.status_code, (200,))
        self.assertEqual(resp.data.get('name', [{}])[0].get('given')[0], 'Johnny')

        # Delete
        resp = self.client.delete(f'/api/patients/{created.get("id")}/')
        self.assertIn(resp.status_code, (200, 204))

    def test_observation_crud_and_filtering(self):
        """Create a Patient, add Observations and test filtering by patient and date range."""

        # Create patient via minimal internal representation (use model to avoid re-validating FHIR here)
        patient = Patient.objects.create(family_name='Filter', given_name='Tester', gender='female', birth_date='1990-01-01')

        # Create two observations with different effective_date
        now = datetime.datetime.utcnow()
        older = (now - datetime.timedelta(days=2)).isoformat() + 'Z'
        newer = (now - datetime.timedelta(hours=1)).isoformat() + 'Z'

        obs1 = {
            'patient_id': patient.id,
            'observation_type': 'temperature',
            'value': 37.0,
            'unit': 'C',
            'effective_date': older,
        }
        obs2 = obs1.copy()
        obs2['value'] = 38.2
        obs2['effective_date'] = newer

        r1 = self.client.post('/api/observations/', obs1, format='json')
        self.assertIn(r1.status_code, (200, 201))
        r2 = self.client.post('/api/observations/', obs2, format='json')
        self.assertIn(r2.status_code, (200, 201))

        # Filter by patient
        resp = self.client.get(f'/api/observations/?patient={patient.id}')
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(len(resp.data) >= 2)

        # Filter by effective_date__gte (should return only newer)
        # Note: django-filter expects param names like 'effective_date__gte'
        cutoff = (now - datetime.timedelta(days=1)).isoformat()
        resp = self.client.get(f'/api/observations/?effective_date__gte={cutoff}')
        self.assertEqual(resp.status_code, 200)

    def test_fhir_validation_errors(self):
        """Send invalid FHIR payloads and expect 400 with validation information."""

        # Missing resourceType
        bad_payload = {
            'name': [{'family': 'Bad', 'given': ['NoType']}],
            'gender': 'male',
            'birthDate': '1980-01-01',
        }
        resp = self.client.post('/api/patients/', bad_payload, format='json')
        self.assertEqual(resp.status_code, 400)

        # Invalid date format
        bad_payload2 = {
            'resourceType': 'Patient',
            'name': [{'family': 'BadDate', 'given': ['X']}],
            'gender': 'male',
            'birthDate': 'not-a-date',
        }
        resp = self.client.post('/api/patients/', bad_payload2, format='json')
        self.assertEqual(resp.status_code, 400)

    def test_swagger_schema_and_docs_available(self):
        """Ensure OpenAPI schema and Swagger UI endpoints are reachable."""

        resp = self.client.get('/api/schema/')
        self.assertEqual(resp.status_code, 200)
        resp = self.client.get('/api/docs/')
        self.assertEqual(resp.status_code, 200)
