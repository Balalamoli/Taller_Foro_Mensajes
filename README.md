# 💬 Foro de Mensajes - Aplicación Web Segura

Aplicación web completa de foro de mensajes con autenticación segura, gestión de usuarios y publicación de mensajes. Desarrollada con Node.js, Express, MySQL y JavaScript vanilla.

---

## 📋 Tabla de Contenidos

1. [Características](#-características)
2. [Tecnologías Utilizadas](#-tecnologías-utilizadas)
3. [Requisitos Previos](#-requisitos-previos)
4. [Estructura del Proyecto](#-estructura-del-proyecto)
5. [Instalación](#-instalación)
6. [Configuración de la Base de Datos](#-configuración-de-la-base-de-datos)
7. [Cómo Ejecutar la Aplicación](#-cómo-ejecutar-la-aplicación)
8. [Uso de la Aplicación](#-uso-de-la-aplicación)
9. [Endpoints de la API](#-endpoints-de-la-api)
10. [Seguridad](#-seguridad)
11. [Solución de Problemas](#-solución-de-problemas)

---

## ✨ Características

### Funcionalidades Principales
- ✅ **Registro de usuarios** con validación de contraseñas seguras
- ✅ **Inicio de sesión** con tokens de autenticación
- ✅ **Publicación de mensajes** en el muro del foro
- ✅ **Edición de mensajes propios** mediante modal interactivo
- ✅ **Eliminación de mensajes propios** con confirmación
- ✅ **Visualización de mensajes** con autor y fecha
- ✅ **Auto-actualización** del foro cada 15 segundos
- ✅ **Sesiones con expiración** (24 horas)

### Características de Seguridad
- 🔒 Contraseñas hasheadas con **bcrypt** (10 rondas)
- 🔒 Tokens criptográficamente seguros con **crypto.randomBytes**
- 🔒 **Rate limiting** para prevenir ataques de fuerza bruta
- 🔒 Protección contra **SQL Injection** (prepared statements)
- 🔒 Protección contra **XSS** (escape de HTML)
- 🔒 Validación de entrada en frontend y backend
- 🔒 Verificación de propiedad de recursos

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** v14+ - Entorno de ejecución de JavaScript
- **Express** v4.18+ - Framework web para Node.js
- **MySQL2** v3.6+ - Cliente MySQL con soporte para Promises
- **bcryptjs** v2.4+ - Hashing de contraseñas
- **express-validator** v7.0+ - Validación de datos
- **cors** v2.8+ - Manejo de CORS

### Frontend
- **HTML5** - Estructura de las páginas
- **CSS3** - Estilos personalizados
- **JavaScript (ES6+)** - Lógica del cliente
- **Pico CSS** v1 - Framework CSS minimalista

### Base de Datos
- **MySQL 8.0** - Sistema de gestión de base de datos relacional

---

## 📦 Requisitos Previos

Antes de instalar y ejecutar la aplicación, asegúrate de tener instalado:

### 1. Node.js y npm
- **Versión requerida**: Node.js v14 o superior
- **Verificar instalación**:
  ```bash
  node --version
  npm --version
  ```
- **Descargar**: [https://nodejs.org/](https://nodejs.org/)

### 2. MySQL Server
- **Versión requerida**: MySQL 8.0 o superior
- **Verificar instalación**:
  - Busca el servicio "MySQL80" en Servicios de Windows
  - O ejecuta: `mysql --version`
- **Descargar**: [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/)

### 3. Cliente MySQL (Recomendado)
- **HeidiSQL** (Windows) - [https://www.heidisql.com/](https://www.heidisql.com/)
- **MySQL Workbench** (Multiplataforma) - [https://www.mysql.com/products/workbench/](https://www.mysql.com/products/workbench/)

### 4. Navegador Web Moderno
- Google Chrome, Firefox, Edge o Safari (versiones recientes)

---

## 📁 Estructura del Proyecto

```
proyecto_foro/
│
├── backend/                    # Servidor Node.js
│   ├── app.js                 # Archivo principal del servidor
│   ├── package.json           # Dependencias del backend
│   ├── package-lock.json      # Versiones exactas de dependencias
│   └── .env                   # Configuración (credenciales DB)
│
├── frontend/                   # Interfaz de usuario
│   ├── index.html             # Página de login
│   ├── registro.html          # Página de registro
│   ├── foro.html              # Muro de mensajes
│   ├── nuevo-mensaje.html     # Crear nuevo mensaje
│   └── style.css              # Estilos personalizados
│
├── database/                   # Scripts de base de datos
│   └── schema.sql             # Esquema de la base de datos
│
├── INICIAR-SERVIDOR.bat       # Script para iniciar el servidor (Windows)
├── EJECUTAR-AQUI.bat          # Script alternativo de inicio
└── README.md                  # Este archivo
```

---

## 🔧 Instalación

### Paso 1: Clonar o Descargar el Proyecto

Si tienes el proyecto en un repositorio Git:
```bash
git clone <url-del-repositorio>
cd proyecto_foro
```

O simplemente descomprime el archivo ZIP en una carpeta.

### Paso 2: Instalar Dependencias del Backend

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
cd backend
npm install
```

Esto instalará todas las dependencias necesarias:
- express
- mysql2
- bcryptjs
- express-validator
- cors

**Tiempo estimado**: 1-2 minutos

### Paso 3: Verificar la Instalación

Verifica que las dependencias se instalaron correctamente:

```bash
npm list --depth=0
```

Deberías ver algo como:
```
backend@1.0.0
├── bcryptjs@2.4.3
├── cors@2.8.5
├── express@4.18.2
├── express-validator@7.0.1
└── mysql2@3.6.5
```

---

## 🗄️ Configuración de la Base de Datos

### Paso 1: Iniciar MySQL Server

#### En Windows:
1. Abre **Servicios** (Win + R → `services.msc`)
2. Busca **MySQL80** (o similar)
3. Clic derecho → **Iniciar**

#### Verificar que MySQL está corriendo:
```bash
# En PowerShell o CMD
Get-Service MySQL80
```

### Paso 2: Conectar a MySQL con HeidiSQL

1. Abre **HeidiSQL**
2. Crea una nueva sesión:
   - **Tipo de red**: MySQL (TCP/IP)
   - **Nombre de host**: `localhost`
   - **Usuario**: `root`
   - **Contraseña**: `root` (o la que configuraste)
   - **Puerto**: `3306`
3. Clic en **Abrir**

### Paso 3: Crear la Base de Datos

1. En HeidiSQL, abre el archivo `database/schema.sql`
2. Clic en el botón **Ejecutar** (▶️) o presiona F9
3. Verifica que se crearon las tablas:
   - `usuarios`
   - `mensajes`
   - `sessions`

#### Contenido de schema.sql:
```sql
-- Crea la base de datos
CREATE DATABASE IF NOT EXISTS foro_mensajes 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE foro_mensajes;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Tabla de mensajes
CREATE TABLE IF NOT EXISTS mensajes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  texto TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- Tabla de sesiones
CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  token VARCHAR(255) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_token (token),
  INDEX idx_user_id (user_id),
  INDEX idx_expires_at (expires_at)
);
```

### Paso 4: Verificar las Tablas

Ejecuta en HeidiSQL:
```sql
USE foro_mensajes;
SHOW TABLES;
```

Deberías ver:
```
+-------------------------+
| Tables_in_foro_mensajes |
+-------------------------+
| mensajes                |
| sessions                |
| usuarios                |
+-------------------------+
```

---

## 🚀 Cómo Ejecutar la Aplicación

### Método 1: Usando el Script de Windows (Recomendado)

1. **Doble clic** en `INICIAR-SERVIDOR.bat`
2. Se abrirá una ventana de terminal
3. Espera a ver el mensaje:
   ```
   ✅ Conectado a MySQL exitosamente
   🚀 Servidor corriendo en http://localhost:3000
   ```

### Método 2: Usando la Terminal

1. Abre una terminal en la carpeta del proyecto
2. Ejecuta:
   ```bash
   cd backend
   node app.js
   ```

### Método 3: Usando npm

1. En la carpeta `backend`:
   ```bash
   npm start
   ```

### Verificar que el Servidor Está Corriendo

Abre tu navegador y ve a:
```
http://localhost:3000/api/health
```

Deberías ver:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Logs del Servidor

Cuando el servidor inicia correctamente, verás:

```
🔄 Intentando conectar a MySQL...
   Host: localhost:3306
   Usuario: root
   Base de datos: foro_mensajes
✅ Conectado a MySQL exitosamente
📊 Tablas encontradas: 3
   - mensajes
   - sessions
   - usuarios

==================================================
🚀 Servidor corriendo en http://localhost:3000
📁 Base de datos: foro_mensajes
✅ CORS habilitado para todos los orígenes
==================================================

Endpoints disponibles:
  POST   http://localhost:3000/api/registro
  POST   http://localhost:3000/api/login
  GET    http://localhost:3000/api/mensajes (requiere auth)
  POST   http://localhost:3000/api/mensajes (requiere auth)
  POST   http://localhost:3000/api/mensajes/:id/editar (requiere auth) ⭐ EDITAR
  PUT    http://localhost:3000/api/mensajes/:id (requiere auth) [alternativo]
  DELETE http://localhost:3000/api/mensajes/:id (requiere auth)
  GET    http://localhost:3000/api/health

⚠️  REINICIA EL SERVIDOR para aplicar cambios
```

---

## 📱 Uso de la Aplicación

### 1. Abrir la Aplicación

Con el servidor corriendo, abre tu navegador y ve a:
```
file:///ruta/completa/al/proyecto/frontend/index.html
```

O simplemente:
1. Navega a la carpeta `frontend`
2. Doble clic en `index.html`

### 2. Registrar un Nuevo Usuario

1. En la página de login, clic en **"Regístrate aquí"**
2. Ingresa un email válido
3. Crea una contraseña que cumpla los requisitos:
   - ✅ Mínimo 8 caracteres
   - ✅ Al menos 1 mayúscula
   - ✅ Al menos 1 minúscula
   - ✅ Al menos 1 número
   - ✅ Al menos 1 carácter especial (!@#$%^&*...)
4. Los indicadores se pondrán verdes ✓ cuando cumplas cada requisito
5. Clic en **"Registrarse"**

**Ejemplo de contraseña válida**: `MiPassword123!`

### 3. Iniciar Sesión

1. Ingresa tu email
2. Ingresa tu contraseña
3. Clic en **"Entrar"**
4. Serás redirigido al foro automáticamente

### 4. Ver Mensajes del Foro

- La página del foro muestra todos los mensajes
- Cada mensaje incluye:
  - 👤 Autor (email del usuario)
  - 📅 Fecha y hora de publicación
  - 📝 Contenido del mensaje
  - ✏️ Botón "Editar" (solo en tus mensajes)
  - 🗑️ Botón "Eliminar" (solo en tus mensajes)
- El foro se actualiza automáticamente cada 15 segundos

### 5. Publicar un Nuevo Mensaje

1. Clic en **"➕ Nuevo Mensaje"** en la barra de navegación
2. Escribe tu mensaje (máximo 500 caracteres)
3. El contador muestra los caracteres usados
4. Clic en **"📤 Publicar Mensaje"**
5. Serás redirigido al foro

### 6. Editar un Mensaje

1. En el foro, busca uno de tus mensajes
2. Clic en el botón **"✏️ Editar"**
3. Se abrirá un modal con el texto actual
4. Modifica el texto
5. Clic en **"💾 Guardar Cambios"**
6. El mensaje se actualizará automáticamente

### 7. Eliminar un Mensaje

1. En el foro, busca uno de tus mensajes
2. Clic en el botón **"🗑️ Eliminar"**
3. Confirma la acción
4. El mensaje se eliminará inmediatamente

### 8. Cerrar Sesión

1. Clic en **"Cerrar Sesión"** en la barra de navegación
2. Serás redirigido a la página de login
3. Tu sesión se eliminará del navegador

---

## 🔌 Endpoints de la API

### Públicos (No requieren autenticación)

#### POST /api/registro
Registra un nuevo usuario.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!"
}
```

**Response (201):**
```json
{
  "mensaje": "Usuario registrado correctamente",
  "usuario": {
    "id": 1,
    "email": "usuario@example.com"
  }
}
```

#### POST /api/login
Inicia sesión y obtiene un token.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!"
}
```

**Response (200):**
```json
{
  "mensaje": "Login exitoso",
  "token": "a1b2c3d4e5f6...",
  "usuario": {
    "id": 1,
    "email": "usuario@example.com"
  }
}
```

#### GET /api/health
Verifica el estado del servidor.

**Response (200):**
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Protegidos (Requieren token de autenticación)

Todos los endpoints protegidos requieren el header:
```
Authorization: Bearer <token>
```

#### GET /api/mensajes
Lista todos los mensajes del foro.

**Response (200):**
```json
[
  {
    "id": 1,
    "texto": "Hola, este es mi primer mensaje",
    "created_at": "2024-01-15T10:30:00.000Z",
    "user_id": 1,
    "autor": "usuario@example.com"
  }
]
```

#### POST /api/mensajes
Publica un nuevo mensaje.

**Request:**
```json
{
  "texto": "Este es mi nuevo mensaje"
}
```

**Response (201):**
```json
{
  "mensaje": "Mensaje publicado",
  "data": {
    "id": 2,
    "texto": "Este es mi nuevo mensaje",
    "created_at": "2024-01-15T10:35:00.000Z",
    "autor": "usuario@example.com"
  }
}
```

#### POST /api/mensajes/:id/editar
Edita un mensaje propio.

**Request:**
```json
{
  "texto": "Mensaje editado"
}
```

**Response (200):**
```json
{
  "mensaje": "Mensaje editado correctamente",
  "data": {
    "id": 2,
    "texto": "Mensaje editado"
  }
}
```

#### DELETE /api/mensajes/:id
Elimina un mensaje propio.

**Response (200):**
```json
{
  "mensaje": "Mensaje eliminado correctamente"
}
```

---

## 🔐 Seguridad

### Medidas Implementadas

#### 1. Autenticación y Sesiones
- ✅ Tokens generados con `crypto.randomBytes(32)` (64 caracteres hexadecimales)
- ✅ Sesiones con expiración de 24 horas
- ✅ Verificación de expiración en cada petición
- ✅ Limpieza automática de sesiones expiradas

#### 2. Contraseñas
- ✅ Requisitos estrictos de complejidad
- ✅ Hashing con bcrypt (10 rondas de salt)
- ✅ Nunca se almacenan en texto plano
- ✅ Validación en frontend y backend

#### 3. Rate Limiting
- ✅ Login: Máximo 5 intentos cada 15 minutos por IP
- ✅ Mensajes: Máximo 10 mensajes por minuto por usuario
- ✅ Previene ataques de fuerza bruta y spam

#### 4. Protección contra Ataques

**SQL Injection:**
- ✅ Prepared statements en todas las consultas
- ✅ Validación de tipos de datos
- ✅ Escape automático de parámetros

**XSS (Cross-Site Scripting):**
- ✅ Escape de HTML en frontend (`escapeHtml()`)
- ✅ Sanitización en backend (`.escape()`)
- ✅ Content-Type headers correctos

**CSRF (Cross-Site Request Forgery):**
- ✅ Tokens de sesión en headers Authorization
- ✅ CORS configurado
- ✅ Verificación de origen

#### 5. Autorización
- ✅ Verificación de propiedad de recursos
- ✅ Solo el autor puede editar/eliminar sus mensajes
- ✅ Middleware de autenticación en rutas protegidas

#### 6. Validación de Datos
- ✅ Email: Formato válido y normalizado
- ✅ Contraseña: Longitud y complejidad
- ✅ Mensajes: 1-500 caracteres, no vacíos
- ✅ Sanitización de espacios y caracteres especiales

---

## 🔧 Solución de Problemas

### Problema 1: "npm no se reconoce como comando"

**Causa**: Node.js no está instalado o no está en el PATH.

**Solución**:
1. Descarga e instala Node.js desde [nodejs.org](https://nodejs.org/)
2. Reinicia la terminal
3. Verifica: `node --version`

### Problema 2: "Error al conectar a MySQL"

**Causa**: MySQL no está corriendo.

**Solución**:
1. Abre Servicios de Windows (Win + R → `services.msc`)
2. Busca "MySQL80"
3. Clic derecho → Iniciar
4. Reinicia el servidor Node.js

### Problema 3: "ER_BAD_DB_ERROR: Unknown database"

**Causa**: La base de datos no existe.

**Solución**:
1. Abre HeidiSQL
2. Ejecuta el archivo `database/schema.sql`
3. Verifica que la base de datos `foro_mensajes` existe
4. Reinicia el servidor

### Problema 4: "ERR_CONNECTION_REFUSED" en el navegador

**Causa**: El servidor Node.js no está corriendo.

**Solución**:
1. Abre una terminal en la carpeta `backend`
2. Ejecuta: `node app.js`
3. Espera a ver "🚀 Servidor corriendo..."
4. Recarga la página en el navegador

### Problema 5: "Sesión expirada"

**Causa**: El token expiró (24 horas).

**Solución**:
1. Cierra sesión
2. Vuelve a iniciar sesión
3. Se generará un nuevo token

### Problema 6: "Demasiados intentos de login"

**Causa**: Rate limiting activado (5 intentos en 15 minutos).

**Solución**:
1. Espera 15 minutos
2. Intenta de nuevo
3. Verifica que la contraseña sea correcta

### Problema 7: "Error al editar mensaje"

**Causa**: El servidor no reconoce la ruta de edición.

**Solución**:
1. Detén el servidor (Ctrl+C)
2. Reinicia: `node app.js`
3. Verifica que veas la ruta `/api/mensajes/:id/editar` en los logs
4. Recarga la página del foro

### Problema 8: Los cambios no se reflejan

**Causa**: Caché del navegador.

**Solución**:
1. Presiona Ctrl + F5 (recarga forzada)
2. O abre el navegador en modo incógnito
3. Limpia la caché del navegador

---

## 📞 Soporte

Si encuentras algún problema no listado aquí:

1. **Revisa los logs del servidor** en la terminal
2. **Abre la consola del navegador** (F12) para ver errores de JavaScript
3. **Verifica que MySQL esté corriendo** y la base de datos exista
4. **Asegúrate de que el servidor esté corriendo** en el puerto 3000

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

## 👨‍💻 Autor

Desarrollado como proyecto de demostración de aplicación web segura con Node.js y MySQL.

---

## 🎉 ¡Listo para Usar!

Tu aplicación de foro está completamente configurada y lista para usar. Disfruta publicando mensajes de forma segura.

**¿Necesitas ayuda?** Revisa la sección de [Solución de Problemas](#-solución-de-problemas) o los logs del servidor para más información.
