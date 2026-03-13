@echo off
chcp 65001 >nul
cls
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║              FORO DE MENSAJES - HACKATHON DAM/DAW            ║
echo ║                                                              ║
echo ║                  DESPLIEGUE AUTOMÁTICO                       ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo.
echo 🚀 Iniciando despliegue del proyecto...
echo.
echo Este script levantará automáticamente:
echo   ✓ Base de datos MySQL 8.0
echo   ✓ Backend API (Node.js + Express)
echo   ✓ Frontend Web (Nginx)
echo.
echo ⏳ Esto puede tardar 1-2 minutos la primera vez...
echo.
echo ═══════════════════════════════════════════════════════════════
echo.

docker-compose up --build

echo.
echo ═══════════════════════════════════════════════════════════════
echo.
echo ℹ️  Si el servidor se detuvo, presiona Ctrl+C para salir
echo.
pause
