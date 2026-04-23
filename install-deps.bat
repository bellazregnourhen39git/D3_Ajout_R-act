@echo off
REM Installation rapide des dépendances React pour Windows

echo.
echo 📦 Installation des dependances React
echo =====================================
echo.

cd frontend

if not exist "package.json" (
    echo Erreur: package.json non trouve dans le repertoire frontend.
    exit /b 1
)

echo [*] Verification de Node.js...
node --version
if errorlevel 1 (
    echo Erreur: Node.js n'est pas installe. Telechargez-le depuis https://nodejs.org/
    exit /b 1
)

echo [*] Suppression de node_modules existant...
if exist "node_modules" (
    rmdir /s /q node_modules
)

echo [*] Installation des dépendances...
call npm install

if errorlevel 1 (
    echo Erreur lors de l'installation.
    exit /b 1
)

echo.
echo ✓ Installation complete!
echo.
echo Pour demarrer l'application:
echo   npm run dev
echo.

pause
