@echo off
setlocal
cd /d "%~dp0"
title ABOU ADAM - React Live

echo ============================================
echo       ABOU ADAM - REACT LIVE WEBSITE
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe.
  echo Installez Node.js LTS depuis https://nodejs.org puis relancez ce fichier.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\vite" (
  echo Installation des dependances React et Vite...
  call npm.cmd install
  if errorlevel 1 (
    echo Echec de l'installation. Verifiez votre connexion internet.
    pause
    exit /b 1
  )
)

echo.
echo Demarrage du site. Le terminal doit rester ouvert.
echo Ouvrez l'adresse affichee ci-dessous dans Chrome.
echo.
call node server.js
pause
