# FHIR Medical React Dashboard

Application React complète pour servir d'interface à une API Django REST Framework basée sur le standard HL7 FHIR.

## 🎯 Fonctionnalités

- ✅ **Authentification JWT** : Login sécurisé avec stockage du token en localStorage
- ✅ **Dashboard des Patients** : Listing avec recherche et filtrage par genre
- ✅ **Détails & Observations** : Affichage des constantes médicales FHIR
- ✅ **Client API Axios** : Header Authorization automatique sur chaque requête
- ✅ **Design Médical** : Interface moderne avec Tailwind CSS et Lucide React
- ✅ **Gestion FHIR** : Extraction correcte des données au format FHIR standard

## 📦 Installation

### Prérequis
- Node.js 16+ 
- npm ou yarn

### Installation du projet

```bash
# Aller dans le répertoire frontend
cd frontend

# Installer les dépendances
npm install
```

## 🚀 Démarrage

### Mode développement

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

### Build pour production

```bash
npm run build
npm run preview
```

## 🏗️ Structure du projet

```
frontend/
├── src/
│   ├── components/
│   │   ├── Login.jsx                 # Page de connexion JWT
│   │   ├── PatientList.jsx           # Listing des patients FHIR
│   │   ├── PatientDetails.jsx        # Détails et observations
│   │   └── Layout.jsx                # Mise en page avec sidebar
│   ├── context/
│   │   └── AuthContext.jsx           # Gestion de l'authentification
│   ├── services/
│   │   └── api.js                    # Client Axios avec intercepteurs
│   ├── App.jsx                       # Routing principal
│   ├── main.jsx                      # Point d'entrée
│   └── index.css                     # Styles Tailwind
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🔑 Service API (api.js)

Le fichier `src/services/api.js` contient:

### `authService`
- `login(username, password)` - Authentification et stockage du token
- `logout()` - Suppression du token
- `getToken()` - Récupération du token
- `isAuthenticated()` - Vérification de l'authentification

### `patientService`
- `getAll(params)` - Récupère tous les patients (avec filtrage optionnel)
- `getById(id)` - Récupère un patient spécifique
- `getObservations(id, params)` - Récupère les observations d'un patient
- `create(data)` - Crée un nouveau patient
- `update(id, data)` - Met à jour un patient
- `delete(id)` - Supprime un patient

### `observationService`
- `getAll(params)` - Récupère toutes les observations
- `create(data)` - Crée une observation

### Intercepteurs Axios
- **Request**: Ajoute automatiquement `Authorization: Bearer <token>` à chaque requête
- **Response**: Gère les erreurs 401 (token expiré) et redirige vers /login

## 📊 Format FHIR

### Patient (FHIR)
```javascript
{
  id: "uuid",
  name: [
    {
      family: "Doe",
      given: ["John"]
    }
  ],
  gender: "male|female|other|unknown",
  birthDate: "1990-01-01",
  identifier: "uuid"
}
```

### Observation (FHIR)
```javascript
{
  id: "uuid",
  observation_type: "temperature|blood-pressure|heart-rate|weight|height",
  value: 36.5,
  unit: "°C|mmHg|bpm|kg|cm",
  effective_date: "2026-04-16T19:30:00Z",
  patient: "patient_id"
}
```

## 🎨 Composants principaux

### PatientList.jsx
- Affiche une grille responsive des patients
- Recherche par nom
- Filtrage par genre
- Extraction correcte des données FHIR
- Cards avec informations: nom, genre, date de naissance, âge
- Navigation vers les détails en cliquant sur une card

### PatientDetails.jsx
- Affiche les informations complètes du patient
- Liste des observations médicales avec icônes colorées
- Types supportés: Température, Tension, Fréquence cardiaque, Poids, Taille
- Formatage des dates et valeurs
- Bouton de retour à la liste

### Login.jsx
- Formulaire d'authentification JWT
- Gestion des erreurs d'authentification
- Affichage des identifiants de démo
- Interface responsive et accessible

## 🔒 Authentification

1. L'utilisateur entre ses identifiants sur `/login`
2. Le service `authService.login()` appelle `/api/auth/login/`
3. Le token JWT reçu est stocké dans `localStorage`
4. Les requêtes suivantes incluent automatiquement le token via l'intercepteur
5. Si le token expire (401), l'utilisateur est redirigé vers `/login`

## 🌐 Configuration CORS

Assurez-vous que votre API Django a CORS configuré:

```python
# settings.py
INSTALLED_APPS = [
    ...
    'corsheaders',
    ...
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    ...
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

## 🧪 Identifiants de test

Par défaut, l'application affiche les identifiants de démo:
- **Username**: `admin`
- **Password**: `admin123`

## 🛠️ Technologies utilisées

- **React 18** - Framework UI
- **Vite** - Build tool ultra-rapide
- **Tailwind CSS** - Styling utility-first
- **Lucide React** - Icônes modernes
- **Axios** - Client HTTP
- **React Router v6** - Routing
- **JWT** - Authentification sans état

## 📝 Notes importantes

### Gestion FHIR
- Le composant `PatientList` extrait correctement `name.family` et `gender` du format FHIR
- Les observations sont affichées avec leurs valeurs et unités
- Les dates sont formatées selon la locale FR

### État du localStorage
- Le token JWT est stocké dans `localStorage.access_token`
- La vérification d'authentification se fait via `AuthContext`
- La déconnexion supprime le token et redirige vers `/login`

### Erreurs courantes

**Erreur 401 Unauthorized**
→ Le token a expiré ou est invalide. L'application redirige automatiquement vers `/login`

**CORS error**
→ Configurez CORS dans votre API Django pour permettre requêtes depuis `http://localhost:3000`

**Données FHIR non extraites**
→ Vérifiez que votre API retourne les données au bon format (consultez `src/services/api.js` pour les mappings)

## 📚 Documentation supplémentaire

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide React Icons](https://lucide.dev)
- [Axios Documentation](https://axios-http.com)
- [HL7 FHIR Standard](https://www.hl7.org/fhir/)

## 📄 Licence

MIT
