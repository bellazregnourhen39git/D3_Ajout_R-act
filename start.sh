#!/bin/bash
# Script de démarrage rapide pour le projet FHIR

echo "🚀 FHIR Medical Dashboard - Démarrage rapide"
echo "============================================="
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les étapes
step() {
    echo -e "${GREEN}✓ $1${NC}"
}

info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

error() {
    echo -e "${RED}✗ $1${NC}"
}

# Vérifier que nous sommes au bon endroit
if [ ! -f "manage.py" ]; then
    error "manage.py non trouvé. Exécutez ce script depuis la racine du projet Django."
    exit 1
fi

# Démarrer Django
info "Démarrage du serveur Django..."
python manage.py runserver &
DJANGO_PID=$!

# Attendre que Django démarre
sleep 3

# Aller dans le répertoire frontend
cd frontend

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    info "Installation des dépendances React..."
    npm install
    step "Dépendances React installées"
fi

# Démarrer le serveur de développement React
info "Démarrage du serveur React..."
npm run dev &
REACT_PID=$!

step "Django tourne sur http://127.0.0.1:8000"
step "React tourne sur http://localhost:3000"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter les serveurs..."
echo ""

# Attendre les processus
wait $DJANGO_PID $REACT_PID
