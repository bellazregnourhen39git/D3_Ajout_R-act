"""Simple IoT simulator that POSTs Observations periodically."""
import time
import requests
import random
import datetime


class IoTClient:
    def __init__(self, base_url, token):
        self.base = base_url.rstrip('/')
        self.headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

    def send_observation(self, patient_id, obs_type, value, unit):
        payload = {
            'observation_type': obs_type,
            'value': value,
            'unit': unit,
            'effective_date': datetime.datetime.utcnow().isoformat() + 'Z',
            'patient_id': patient_id
        }
        url = f"{self.base}/api/observations/"
        resp = requests.post(url, json=payload, headers=self.headers)
        return resp


def simulate(base_url, token, patient_id, iterations=10, delay=2):
    client = IoTClient(base_url, token)
    for _ in range(iterations):
        val = round(random.uniform(36.0, 39.0), 1)
        r = client.send_observation(patient_id, 'temperature', val, 'C')
        print(r.status_code, r.text)
        time.sleep(delay)

if __name__ == '__main__':
    print('Example: replace with real base_url and token')
