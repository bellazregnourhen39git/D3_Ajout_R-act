@echo off
REM Script de démarrage rapide pour le projet FHIR sur Windows

echo.
echo 🚀 FHIR Medical Dashboard - Demarrage rapide
echo =============================================
echo.

REM Vérifier que nous sommes au bon endroit
if not exist "manage.py" (
    echo Erreur: manage.py non trouve. Executez ce script depuis la racine du projet Django.
    exit /b 1
)

REM Vérifier que Python est disponible
python --version >nul 2>&1
if errorlevel 1 (
    echo Erreur: Python non trouve. Assurez-vous que Python est installe et dans le PATH.
    exit /b 1
)

REM Démarrer Django
echo [*] Demarrage du serveur Django...
start "Django Server" cmd /k python manage.py runserver

REM Attendre que Django démarre
timeout /t 3 /nobreak

REM Aller dans le répertoire frontend
cd frontend

REM Vérifier que npm est disponible
npm --version >nul 2>&1
if errorlevel 1 (
    echo Erreur: npm non trouve. Assurez-vous que Node.js est installe.
    exit /b 1
)

REM Installer les dépendances si nécessaire
if not exist "node_modules" (
    echo [*] Installation des dependances React...
    call npm install
    if errorlevel 1 (
        echo Erreur lors de l'installation des dependances.
        exit /b 1
    )
)

REM Démarrer le serveur de développement React
echo [*] Demarrage du serveur React...
start "React Server" cmd /k npm run dev

cd ..

echo.
echo ✓ Django tourne sur http://127.0.0.1:8000
echo ✓ React tourne sur http://localhost:3000
echo.
echo Application prete! Ouvrez http://localhost:3000 dans votre navigateur.
echo.
pause
