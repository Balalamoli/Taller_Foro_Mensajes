const express = require('express');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

// Configuración de la base de datos (sin dotenv)
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'foro_mensajes',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000
};

// Pool de conexiones
let pool;

// Rate limiting simple (en memoria)
const loginAttempts = new Map();
const messageAttempts = new Map();

// Limpiar intentos cada 15 minutos
setInterval(() => {
  loginAttempts.clear();
  messageAttempts.clear();
}, 15 * 60 * 1000);

// Inicializar conexión a la base de datos
async function initDB() {
  try {
    console.log('🔄 Intentando conectar a MySQL...');
    console.log(`   Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`   Usuario: ${dbConfig.user}`);
    console.log(`   Base de datos: ${dbConfig.database}`);
    
    // Reintentar conexión hasta 30 veces (30 segundos)
    let retries = 30;
    while (retries > 0) {
      try {
        pool = mysql.createPool(dbConfig);
        const connection = await pool.getConnection();
        
        console.log('✅ Conectado a MySQL exitosamente');
        
        // Verificar que las tablas existen
        const [tables] = await connection.query('SHOW TABLES');
        console.log(`📊 Tablas encontradas: ${tables.length}`);
        
        if (tables.length === 0) {
          console.warn('⚠️  No se encontraron tablas. Esperando inicialización...');
          connection.release();
          await new Promise(resolve => setTimeout(resolve, 2000));
          retries--;
          continue;
        }
        
        tables.forEach(table => {
          console.log(`   - ${Object.values(table)[0]}`);
        });
        
        connection.release();
        return true;
      } catch (err) {
        retries--;
        if (retries === 0) throw err;
        console.log(`⏳ Esperando MySQL... (${retries} intentos restantes)`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return false;
  } catch (error) {
    console.error('❌ Error al conectar a MySQL:');
    console.error(`   Mensaje: ${error.message}`);
    console.error(`   Código: ${error.code}`);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 MySQL no está corriendo. Verifica el contenedor de MySQL.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('💡 Usuario o contraseña incorrectos.');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('💡 La base de datos no existe.');
    }
    
    return false;
  }
}

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Middleware de autenticación
const requireAuth = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  
  try {
    const [sessions] = await pool.query(
      'SELECT user_id, expires_at FROM sessions WHERE token = ?',
      [token]
    );
    
    if (sessions.length === 0) {
      return res.status(401).json({ error: 'Sesión inválida' });
    }
    
    // Verificar expiración
    const session = sessions[0];
    if (session.expires_at && new Date(session.expires_at) < new Date()) {
      // Eliminar sesión expirada
      await pool.query('DELETE FROM sessions WHERE token = ?', [token]);
      return res.status(401).json({ error: 'Sesión expirada. Por favor, inicia sesión de nuevo.' });
    }
    
    req.userId = session.user_id;
    next();
  } catch (error) {
    console.error('Error en autenticación:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Validador de contraseña segura
const validateSecurePassword = (password) => {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una mayúscula');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una minúscula');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('La contraseña debe contener al menos un número');
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('La contraseña debe contener al menos un carácter especial');
  }
  
  return errors;
};

// Generar token seguro
function generateSecureToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Rate limiting middleware
function rateLimitLogin(req, res, next) {
  const ip = req.ip;
  const attempts = loginAttempts.get(ip) || { count: 0, firstAttempt: Date.now() };
  
  // Resetear si han pasado más de 15 minutos
  if (Date.now() - attempts.firstAttempt > 15 * 60 * 1000) {
    loginAttempts.delete(ip);
    return next();
  }
  
  // Máximo 5 intentos en 15 minutos
  if (attempts.count >= 5) {
    return res.status(429).json({ 
      error: 'Demasiados intentos de login. Intenta de nuevo en 15 minutos.' 
    });
  }
  
  attempts.count++;
  attempts.firstAttempt = attempts.firstAttempt || Date.now();
  loginAttempts.set(ip, attempts);
  
  next();
}

function rateLimitMessages(req, res, next) {
  const userId = req.userId;
  const attempts = messageAttempts.get(userId) || { count: 0, firstAttempt: Date.now() };
  
  // Resetear si han pasado más de 1 minuto
  if (Date.now() - attempts.firstAttempt > 60 * 1000) {
    messageAttempts.delete(userId);
    return next();
  }
  
  // Máximo 10 mensajes por minuto
  if (attempts.count >= 10) {
    return res.status(429).json({ 
      error: 'Demasiados mensajes. Espera un momento antes de publicar más.' 
    });
  }
  
  attempts.count++;
  attempts.firstAttempt = attempts.firstAttempt || Date.now();
  messageAttempts.set(userId, attempts);
  
  next();
}

// RUTAS DE AUTENTICACIÓN

// Registro
app.post('/api/registro',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8, max: 100 }),
  async (req, res) => {
    console.log('═══════════════════════════════════════');
    console.log('📥 Petición de registro recibida');
    console.log('Body:', req.body);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ error: 'Datos inválidos', detalles: errors.array() });
    }

    const { email, password } = req.body;
    
    // Validar requisitos de seguridad de la contraseña
    const passwordErrors = validateSecurePassword(password);
    if (passwordErrors.length > 0) {
      console.log('❌ Contraseña no cumple requisitos:', passwordErrors);
      return res.status(400).json({ 
        error: 'La contraseña no cumple los requisitos de seguridad',
        detalles: passwordErrors
      });
    }

    try {
      console.log(`📝 Intento de registro: ${email}`);
      
      // Verificar si el email ya existe
      console.log('🔍 Verificando si el email ya existe...');
      const [existingUsers] = await pool.query(
        'SELECT id FROM usuarios WHERE email = ?',
        [email]
      );

      if (existingUsers.length > 0) {
        console.log(`⚠️  Email ya registrado: ${email}`);
        return res.status(400).json({ error: 'El email ya está registrado' });
      }

      // Hashear contraseña
      console.log(`🔐 Hasheando contraseña para: ${email}`);
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar usuario en la base de datos
      console.log(`💾 Insertando usuario en BD: ${email}`);
      const [result] = await pool.query(
        'INSERT INTO usuarios (email, password) VALUES (?, ?)',
        [email, hashedPassword]
      );

      console.log(`✅ Usuario registrado en BD: ID=${result.insertId}, Email=${email}`);
      console.log('═══════════════════════════════════════');

      res.status(201).json({ 
        mensaje: 'Usuario registrado correctamente',
        usuario: { id: result.insertId, email }
      });
    } catch (error) {
      console.error('❌ Error en registro:', error);
      console.error('   Código:', error.code);
      console.error('   SQL:', error.sql);
      console.error('   Mensaje:', error.message);
      console.log('═══════════════════════════════════════');
      res.status(500).json({ 
        error: 'Error del servidor al registrar usuario',
        detalle: error.code === 'ER_NO_SUCH_TABLE' ? 'La tabla usuarios no existe. Ejecuta database/schema.sql' : error.message
      });
    }
  }
);

// Login
app.post('/api/login',
  rateLimitLogin,
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    const { email, password } = req.body;

    try {
      // Buscar usuario
      const [usuarios] = await pool.query(
        'SELECT id, email, password FROM usuarios WHERE email = ?',
        [email]
      );

      if (usuarios.length === 0) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      const usuario = usuarios[0];

      // Verificar contraseña
      const passwordValido = await bcrypt.compare(password, usuario.password);
      if (!passwordValido) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      // Crear token de sesión seguro con crypto
      const token = generateSecureToken();
      
      // Calcular fecha de expiración (24 horas)
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      await pool.query(
        'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)',
        [token, usuario.id, expiresAt]
      );

      console.log(`✅ Sesión creada en BD: UserID=${usuario.id}, Email=${usuario.email}, Expira=${expiresAt.toISOString()}`);

      res.json({ 
        mensaje: 'Login exitoso',
        token,
        usuario: { id: usuario.id, email: usuario.email }
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ error: 'Error del servidor' });
    }
  }
);

// RUTAS DE MENSAJES

// Listar todos los mensajes (requiere autenticación)
app.get('/api/mensajes', requireAuth, async (req, res) => {
  try {
    const [mensajes] = await pool.query(`
      SELECT m.id, m.texto, m.created_at, m.user_id, u.email as autor
      FROM mensajes m
      INNER JOIN usuarios u ON m.user_id = u.id
      ORDER BY m.created_at DESC
    `);

    res.json(mensajes);
  } catch (error) {
    console.error('Error al listar mensajes:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Publicar mensaje
app.post('/api/mensajes',
  requireAuth,
  rateLimitMessages,
  body('texto').isLength({ min: 1, max: 500 }).trim().escape(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'El mensaje debe tener entre 1 y 500 caracteres' });
    }

    const { texto } = req.body;

    try {
      // Insertar mensaje en la base de datos
      const [result] = await pool.query(
        'INSERT INTO mensajes (user_id, texto) VALUES (?, ?)',
        [req.userId, texto]
      );

      const [usuario] = await pool.query(
        'SELECT email FROM usuarios WHERE id = ?',
        [req.userId]
      );

      console.log(`✅ Mensaje guardado en BD: ID=${result.insertId}, UserID=${req.userId}, Autor=${usuario[0].email}`);

      res.status(201).json({
        mensaje: 'Mensaje publicado',
        data: {
          id: result.insertId,
          texto,
          created_at: new Date().toISOString(),
          autor: usuario[0].email
        }
      });
    } catch (error) {
      console.error('Error al publicar mensaje:', error);
      res.status(500).json({ error: 'Error del servidor' });
    }
  }
);

// Editar mensaje propio (usando POST en lugar de PUT para mayor compatibilidad)
app.post('/api/mensajes/:id/editar',
  requireAuth,
  body('texto').isLength({ min: 1, max: 500 }).trim().escape(),
  async (req, res) => {
    console.log('═══════════════════════════════════════');
    console.log('📝 POST /api/mensajes/:id/editar - Petición recibida');
    console.log('ID del mensaje:', req.params.id);
    console.log('User ID:', req.userId);
    console.log('Body:', req.body);
    
    const mensajeId = parseInt(req.params.id);
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ 
        error: 'El mensaje debe tener entre 1 y 500 caracteres',
        detalles: errors.array()
      });
    }

    const { texto } = req.body;
    console.log('Texto a guardar:', texto);

    try {
      // Verificar que el mensaje existe y pertenece al usuario
      console.log('🔍 Verificando propiedad del mensaje...');
      const [mensajes] = await pool.query(
        'SELECT user_id FROM mensajes WHERE id = ?',
        [mensajeId]
      );

      if (mensajes.length === 0) {
        console.log('❌ Mensaje no encontrado:', mensajeId);
        return res.status(404).json({ error: 'Mensaje no encontrado' });
      }

      console.log('Mensaje encontrado. User ID del mensaje:', mensajes[0].user_id);
      console.log('User ID de la sesión:', req.userId);

      if (mensajes[0].user_id !== req.userId) {
        console.log('❌ Usuario no autorizado para editar este mensaje');
        return res.status(403).json({ error: 'No puedes editar mensajes de otros usuarios' });
      }

      // Actualizar mensaje en la base de datos
      console.log('💾 Actualizando mensaje en BD...');
      const [result] = await pool.query(
        'UPDATE mensajes SET texto = ? WHERE id = ?',
        [texto, mensajeId]
      );

      console.log('Resultado de UPDATE:', result);
      console.log(`✅ Mensaje editado en BD: ID=${mensajeId}, UserID=${req.userId}`);
      console.log('═══════════════════════════════════════');

      res.json({ 
        mensaje: 'Mensaje editado correctamente',
        data: { id: mensajeId, texto }
      });
    } catch (error) {
      console.error('❌ Error al editar mensaje:', error);
      console.error('   Código:', error.code);
      console.error('   SQL:', error.sql);
      console.error('   Mensaje:', error.message);
      console.log('═══════════════════════════════════════');
      res.status(500).json({ error: 'Error del servidor al editar mensaje' });
    }
  }
);

// Editar mensaje propio (MANTENER PUT para compatibilidad)
app.put('/api/mensajes/:id',
  requireAuth,
  body('texto').isLength({ min: 1, max: 500 }).trim().escape(),
  async (req, res) => {
    console.log('═══════════════════════════════════════');
    console.log('📝 PUT /api/mensajes/:id - Petición recibida');
    console.log('ID del mensaje:', req.params.id);
    console.log('User ID:', req.userId);
    console.log('Body:', req.body);
    
    const mensajeId = parseInt(req.params.id);
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ 
        error: 'El mensaje debe tener entre 1 y 500 caracteres',
        detalles: errors.array()
      });
    }

    const { texto } = req.body;
    console.log('Texto a guardar:', texto);

    try {
      // Verificar que el mensaje existe y pertenece al usuario
      console.log('🔍 Verificando propiedad del mensaje...');
      const [mensajes] = await pool.query(
        'SELECT user_id FROM mensajes WHERE id = ?',
        [mensajeId]
      );

      if (mensajes.length === 0) {
        console.log('❌ Mensaje no encontrado:', mensajeId);
        return res.status(404).json({ error: 'Mensaje no encontrado' });
      }

      console.log('Mensaje encontrado. User ID del mensaje:', mensajes[0].user_id);
      console.log('User ID de la sesión:', req.userId);

      if (mensajes[0].user_id !== req.userId) {
        console.log('❌ Usuario no autorizado para editar este mensaje');
        return res.status(403).json({ error: 'No puedes editar mensajes de otros usuarios' });
      }

      // Actualizar mensaje en la base de datos
      console.log('💾 Actualizando mensaje en BD...');
      const [result] = await pool.query(
        'UPDATE mensajes SET texto = ? WHERE id = ?',
        [texto, mensajeId]
      );

      console.log('Resultado de UPDATE:', result);
      console.log(`✅ Mensaje editado en BD: ID=${mensajeId}, UserID=${req.userId}`);
      console.log('═══════════════════════════════════════');

      res.json({ 
        mensaje: 'Mensaje editado correctamente',
        data: { id: mensajeId, texto }
      });
    } catch (error) {
      console.error('❌ Error al editar mensaje:', error);
      console.error('   Código:', error.code);
      console.error('   SQL:', error.sql);
      console.error('   Mensaje:', error.message);
      console.log('═══════════════════════════════════════');
      res.status(500).json({ error: 'Error del servidor al editar mensaje' });
    }
  }
);

// Eliminar mensaje propio
app.delete('/api/mensajes/:id', requireAuth, async (req, res) => {
  const mensajeId = parseInt(req.params.id);

  try {
    // Verificar que el mensaje existe y pertenece al usuario
    const [mensajes] = await pool.query(
      'SELECT user_id FROM mensajes WHERE id = ?',
      [mensajeId]
    );

    if (mensajes.length === 0) {
      return res.status(404).json({ error: 'Mensaje no encontrado' });
    }

    if (mensajes[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'No puedes eliminar mensajes de otros usuarios' });
    }

    // Eliminar mensaje de la base de datos
    await pool.query('DELETE FROM mensajes WHERE id = ?', [mensajeId]);

    console.log(`✅ Mensaje eliminado de BD: ID=${mensajeId}, UserID=${req.userId}`);

    res.json({ mensaje: 'Mensaje eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar mensaje:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Ruta de health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// Iniciar servidor
async function startServer() {
  const dbConnected = await initDB();
  
  if (!dbConnected) {
    console.error('❌ No se pudo conectar a la base de datos');
    console.log('');
    console.log('📋 PASOS PARA SOLUCIONAR:');
    console.log('1. Abre HeidiSQL y conéctate a MySQL');
    console.log('2. Ejecuta el archivo database/schema.sql');
    console.log('3. Verifica que la base de datos "foro_mensajes" exista');
    console.log('4. Reinicia este servidor');
    console.log('');
    process.exit(1);
  }
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('='.repeat(50));
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📁 Base de datos: ${dbConfig.database}`);
    console.log(`✅ CORS habilitado para todos los orígenes`);
    console.log('='.repeat(50));
    console.log('');
    console.log('Endpoints disponibles:');
    console.log(`  POST   http://localhost:${PORT}/api/registro`);
    console.log(`  POST   http://localhost:${PORT}/api/login`);
    console.log(`  GET    http://localhost:${PORT}/api/mensajes (requiere auth)`);
    console.log(`  POST   http://localhost:${PORT}/api/mensajes (requiere auth)`);
    console.log(`  POST   http://localhost:${PORT}/api/mensajes/:id/editar (requiere auth) ⭐ EDITAR`);
    console.log(`  PUT    http://localhost:${PORT}/api/mensajes/:id (requiere auth) [alternativo]`);
    console.log(`  DELETE http://localhost:${PORT}/api/mensajes/:id (requiere auth)`);
    console.log(`  GET    http://localhost:${PORT}/api/health`);
    console.log('');
    console.log('⚠️  REINICIA EL SERVIDOR para aplicar cambios');
    console.log('');
  });
}

startServer();
