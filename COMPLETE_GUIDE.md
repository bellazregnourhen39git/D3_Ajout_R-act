# 📋 Guide Complet - Application React FHIR

## 🎯 Objectif

Créer une interface React moderne qui remplace Swagger pour votre API Django REST Framework FHIR.

---

## ✅ Ce qui a été créé

### Structure du projet
```
D3 - Copie/
├── frontend/                         # Application React Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx            # Authentification JWT
│   │   │   ├── PatientList.jsx      # Listing des patients FHIR
│   │   │   ├── PatientDetails.jsx   # Détails + observations
│   │   │   └── Layout.jsx           # Sidebar + navigation
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Gestion de l'auth
│   │   ├── services/
│   │   │   └── api.js               # Client Axios configuré ⭐
│   │   ├── App.jsx                  # Routing
│   │   ├── main.jsx                 # Entry point
│   │   └── index.css                # Tailwind styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── README.md
│
├── config/                          # Configuration Django existante
├── fhir_api/                        # API Django existante
├── manage.py
├── requirements.txt
├── start.bat                        # Scripts de démarrage
├── start.sh
├── install-deps.bat
├── DJANGO_SETUP.md                 # Configuration Django
└── COMPLETE_GUIDE.md               # Ce fichier
```

---

## 🚀 Démarrage rapide (Windows)

### Option 1: Script automatique
```bash
start.bat
```
Cela démarre Django ET React automatiquement dans deux fenêtres séparées.

### Option 2: Manuel

**Terminal 1 - Django:**
```bash
python manage.py runserver
```

**Terminal 2 - React:**
```bash
cd frontend
npm install
npm run dev
```

Ensuite, ouvrez **http://localhost:3000** dans votre navigateur.

---

## 🔑 Service API (api.js)

Le cœur de la communication entre React et Django.

```javascript
// src/services/api.js
```

### Structure complète:

#### 1. **Configuration Axios**
```javascript
const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { 'Content-Type': 'application/json' }
});
```

#### 2. **Intercepteur Request (Ajoute le JWT)**
```javascript
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

#### 3. **Intercepteur Response (Gère les erreurs 401)**
```javascript
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Services disponibles:

**authService**
- `login(username, password)` → Retourne `{access, refresh}`
- `logout()` → Supprime le token
- `getToken()` → Récupère le token stocké
- `isAuthenticated()` → Booléen

**patientService**
- `getAll(params)` → GET `/api/patients/`
- `getById(id)` → GET `/api/patients/{id}/`
- `getObservations(id, params)` → GET `/api/patients/{id}/observations/`
- `create(data)` → POST `/api/patients/`
- `update(id, data)` → PUT `/api/patients/{id}/`
- `delete(id)` → DELETE `/api/patients/{id}/`

**observationService**
- `getAll(params)` → GET `/api/observations/`
- `create(data)` → POST `/api/observations/`

---

## 📊 Composant PatientList.jsx

Affiche la liste des patients avec recherche et filtrage.

### Fonctionnalités:
✅ Recherche par nom en temps réel
✅ Filtrage par genre
✅ Extraction correcte des données FHIR
✅ Cards responsive
✅ Navigation vers les détails

### Extraction FHIR:
```javascript
// Format FHIR reçu:
{
  id: 1,
  name: [{ family: "Doe", given: ["John"] }],
  gender: "male",
  birthDate: "1990-01-01"
}

// Le composant extrait:
function getPatientName(patient) {
  if (patient.name && Array.isArray(patient.name)) {
    const nameObj = patient.name[0];
    return `${nameObj.given.join(' ')} ${nameObj.family}`;
  }
  return `${patient.given_name} ${patient.family_name}`;
}
```

### UI:
- Header avec informations clés (sexe, date, âge)
- Badges colorés pour le genre
- Icônes Lucide React pour les données médicales
- Design responsive (mobile-first)

---

## 🏥 Composant PatientDetails.jsx

Affiche les détails d'un patient et ses observations.

### Données affichées:
- **Informations personnelles**: Nom, ID, genre, date de naissance, âge
- **Contact**: Email, téléphone, adresse
- **Assurance**: Numéro de sécu, assureur
- **Observations médicales**: Température, tension, fréquence cardiaque, poids, taille

### Observations supportées:
```javascript
{
  'temperature': { icon: Thermometer, color: red, unit: '°C' },
  'blood-pressure': { icon: Heart, color: purple, unit: 'mmHg' },
  'heart-rate': { icon: Activity, color: pink, unit: 'bpm' },
  'weight': { icon: Weight, color: blue, unit: 'kg' },
  'height': { icon: Ruler, color: green, unit: 'cm' }
}
```

---

## 🔒 Authentification JWT

### Flux:
1. **Login** (Login.jsx)
   - Form avec username/password
   - Appelle `authService.login()`

2. **Token obtenu**
   - Stocké dans `localStorage.access_token`
   - Contexte AuthContext mis à jour

3. **Requêtes protégées**
   - L'intercepteur ajoute `Authorization: Bearer <token>`

4. **Token expiré?**
   - Intercepteur détecte 401
   - Utilisateur redirigé vers `/login`

### Endpoints JWT (Django):
```
POST /api/token/          → Obtenir access + refresh tokens
POST /api/token/refresh/  → Renouveler l'access token
```

---

## 📱 Design & Styling

### Tailwind CSS
- **Colors**: Medical theme (bleu marine et cyan)
- **Responsive**: Mobile-first approach
- **Components**: Cards, badges, buttons, forms

### Lucide Icons
Icônes modernes pour:
- Authentification (LogIn, LogOut)
- Navigation (Menu, X, ArrowLeft)
- Données médicales (Heart, Thermometer, Activity, etc.)

---

## ⚙️ Configuration Django requise

### 1. CORS Headers
```python
# settings.py
INSTALLED_APPS = [..., 'corsheaders']
MIDDLEWARE = ['corsheaders.middleware.CorsMiddleware', ...]
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### 2. JWT Authentication
```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
}
```

### 3. URLs
```python
# config/urls.py
path('api/token/', TokenObtainPairView.as_view()),
path('api/', include(router.urls)),  # Patients, observations, etc.
```

### 4. Serializers (Format FHIR)
```python
class PatientFHIRSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    birthDate = serializers.DateField(source='birth_date')
    
    def get_name(self, obj):
        return [{
            'family': obj.family_name,
            'given': [obj.given_name]
        }]
```

---

## 🧪 Test de l'application

### 1. Vérifier Django
```bash
curl http://127.0.0.1:8000/api/patients/ \
  -H "Authorization: Bearer <votre_token>"
```

### 2. Authentification
```bash
curl -X POST http://127.0.0.1:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### 3. React
Ouvrez http://localhost:3000 et:
1. Connectez-vous (admin/admin123)
2. Vérifiez la liste des patients
3. Cliquez sur un patient pour voir ses détails

---

## 🐛 Troubleshooting

### ❌ "Cannot GET /api/patients/"
**Cause**: JWT non envoyé ou invalide
**Solution**: Vérifiez `Authorization` header dans Network tab

### ❌ "CORS error"
**Cause**: CORS non configuré dans Django
**Solution**: Voir DJANGO_SETUP.md

### ❌ "404 patients not found"
**Cause**: Endpoint incorrect
**Solution**: Vérifiez que c'est `/api/patients/` (pas `/api/v1/...`)

### ❌ "React ne trouve pas django"
**Cause**: Django n'écoute pas sur 8000
**Solution**: Lancez `python manage.py runserver`

### ❌ "Token expiré"
**Cause**: ACCESS_TOKEN_LIFETIME trop court
**Solution**: Augmentez dans SIMPLE_JWT ou implémentez refresh

---

## 📦 Stack technologique

| Couche | Technologie | Version |
|--------|------------|---------|
| **Frontend** | React | 18.2.0 |
| **Build** | Vite | 5.0.0 |
| **Styling** | Tailwind CSS | 3.3.0 |
| **HTTP** | Axios | 1.6.0 |
| **Icons** | Lucide React | 0.294.0 |
| **Routing** | React Router | 6.21.0 |
| **Backend** | Django | 6.0+ |
| **API** | Django REST Framework | 3.14+ |
| **Auth** | djangorestframework-simplejwt | 5.3+ |
| **CORS** | django-cors-headers | 4.3+ |

---

## 🎨 Personnalisation

### Changer les couleurs médicales
```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      medical: {
        50: '#f8fafc',    // Très clair
        500: '#0ea5e9',   // Secondaire
        600: '#0284c7',   // Principal
        700: '#0369a1',   // Hover
        900: '#0c2340',   // Dark (sidebar)
      }
    }
  }
}
```

### Ajouter un nouvel endpoint
```javascript
// src/services/api.js
export const newService = {
  getData: async () => {
    const response = await apiClient.get('/new-endpoint/');
    return response.data;
  }
};

// Utiliser dans un composant
import { newService } from '../services/api';
```

### Créer un nouveau composant
```javascript
// src/components/NewComponent.jsx
import { useEffect, useState } from 'react';
import { someService } from '../services/api';

export default function NewComponent() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const result = await someService.getAll();
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  return <div>{/* Render data */}</div>;
}
```

---

## 📚 Ressources

- **React**: https://react.dev
- **Vite**: https://vitejs.dev
- **Tailwind**: https://tailwindcss.com
- **Lucide Icons**: https://lucide.dev
- **Axios**: https://axios-http.com
- **Django REST**: https://www.django-rest-framework.org
- **JWT**: https://django-rest-framework-simplejwt.readthedocs.io
- **FHIR Standard**: https://www.hl7.org/fhir/

---

## 🎓 Prochaines étapes

1. ✅ **Application de base fonctionnelle**
   - Login/Logout
   - Liste des patients
   - Détails des patients
   - Observations médicales

2. 🔄 **Améliorations futures**
   - Ajouter/modifier des patients
   - Historique des observations
   - Graphiques des données médicales
   - Export en PDF
   - Synchronisation temps réel (WebSocket)
   - Mode hors-ligne

3. 🚀 **Production**
   - Build: `npm run build`
   - Déployer sur serveur (Vercel, Netlify, etc.)
   - Configurer HTTPS
   - Optimiser les performances

---

## 💡 Notes importantes

### Format FHIR
L'application extrait automatiquement:
- `name.family` + `name.given` → Affiche complet
- `gender` → Badge coloré (M/F)
- `birthDate` → Calcul de l'âge
- `observations` → Affichage avec icônes

### Sécurité
- ✅ JWT stocké en localStorage (acceptable pour dev)
- ⚠️ À améliorer: Utiliser httpOnly cookies en production
- ✅ Token absent → Redirection automatique vers /login
- ✅ CORS configuré pour éviter les accès non autorisés

### Performance
- ✅ Vite pour builds ultra-rapides
- ✅ React lazy loading possible
- ✅ Pagination Django côté serveur
- ✅ Debounce sur recherche possible

---

## ✅ Checklist finale

- [x] Service API complet (api.js)
- [x] Authentification JWT
- [x] Liste des patients (FHIR)
- [x] Détails des patients + observations
- [x] Design responsive + moderne
- [x] Navigation + Sidebar
- [x] Gestion d'erreurs
- [x] Loading states
- [x] Tailwind CSS + Lucide Icons
- [x] Documentation complète

**Vous êtes prêt à lancer votre application!** 🚀
