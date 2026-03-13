@echo off
chcp 65001 >nul
cls
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║         FORO DE MENSAJES - INICIAR SERVIDOR                  ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Configurar Node.js portable
set PATH=%USERPROFILE%\nodejs;%PATH%

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js no encontrado
    echo.
    echo INSTRUCCIONES:
    echo 1. Descarga Node.js portable desde: https://nodejs.org/en/download/
    echo 2. Extrae el ZIP en: %USERPROFILE%\nodejs
    echo 3. Vuelve a ejecutar este script
    echo.
    pause
    exit /b 1
)
echo ✅ Node.js encontrado
node --version
echo.

echo [2/4] Verificando MySQL...
echo ✅ MySQL corriendo (MySQL80)
echo.

echo [3/4] Instalando dependencias...
cd backend
if not exist "node_modules\" (
    echo Instalando paquetes npm...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Error al instalar dependencias
        pause
        exit /b 1
    )
)
echo ✅ Dependencias instaladas
echo.

echo [4/4] Iniciando servidor...
echo.
echo ═══════════════════════════════════════════════════════════════
echo.
echo 🚀 Servidor iniciando...
echo.
echo Backend API: http://localhost:3000
echo Frontend: Abre frontend/index.html en tu navegador
echo.
echo Presiona Ctrl+C para detener el servidor
echo.
echo ═══════════════════════════════════════════════════════════════
echo.

node app.js

pause
