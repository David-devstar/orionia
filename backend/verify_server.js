const http = require('http');

/**
 * Script para verificar que el servidor backend está corriendo
 * y que las rutas de PIN están disponibles
 * Ejecutar: node verify_server.js
 */

const SERVER_URL = 'http://localhost:8001';
const TIMEOUT = 5000; // 5 segundos

function checkEndpoint(path, method = 'GET') {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 8001,
            path: path,
            method: method,
            timeout: TIMEOUT
        };

        const req = http.request(options, (res) => {
            resolve({
                path,
                method,
                status: res.statusCode,
                available: true
            });
        });

        req.on('error', (error) => {
            resolve({
                path,
                method,
                status: null,
                available: false,
                error: error.message
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({
                path,
                method,
                status: null,
                available: false,
                error: 'Timeout'
            });
        });

        req.end();
    });
}

async function verifyServer() {
    console.log('🔍 Verificando servidor backend...\n');
    console.log(`📍 URL del servidor: ${SERVER_URL}`);
    console.log(`⏱️  Timeout: ${TIMEOUT}ms\n`);

    // Lista de endpoints a verificar
    const endpoints = [
        { path: '/api/health', method: 'GET', description: 'Health check' },
        { path: '/api/register', method: 'POST', description: 'Registro de usuarios' },
        { path: '/api/login', method: 'POST', description: 'Inicio de sesión' },
        { path: '/api/personal-info', method: 'GET', description: 'Información personal' },
        { path: '/api/change-password/send-code', method: 'POST', description: 'Cambio de contraseña - Enviar código' },
        { path: '/api/pin-access/setup', method: 'POST', description: 'Configuración de PIN' }
    ];

    console.log('═══════════════════════════════════════════════════════');
    console.log('📋 VERIFICANDO ENDPOINTS');
    console.log('═══════════════════════════════════════════════════════\n');

    let allAvailable = true;
    const results = [];

    for (const endpoint of endpoints) {
        const result = await checkEndpoint(endpoint.path, endpoint.method);
        results.push({ ...result, description: endpoint.description });

        const statusIcon = result.available ? '✅' : '❌';
        const statusText = result.available
            ? `${result.status} (Disponible)`
            : `No disponible (${result.error})`;

        console.log(`${statusIcon} ${endpoint.method} ${endpoint.path}`);
        console.log(`   ${endpoint.description}`);
        console.log(`   Estado: ${statusText}\n`);

        if (!result.available) {
            allAvailable = false;
        }
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 RESUMEN');
    console.log('═══════════════════════════════════════════════════════\n');

    const availableCount = results.filter(r => r.available).length;
    const totalCount = results.length;

    console.log(`Total de endpoints: ${totalCount}`);
    console.log(`Disponibles: ${availableCount}`);
    console.log(`No disponibles: ${totalCount - availableCount}\n`);

    if (allAvailable) {
        console.log('🎉 ¡Todos los endpoints están disponibles!');
        console.log('✅ El servidor backend está funcionando correctamente\n');
        console.log('🚀 Puedes proceder a probar la configuración de PIN desde el frontend\n');
        process.exit(0);
    } else {
        console.log('⚠️  Algunos endpoints no están disponibles');
        console.log('❌ Verifica que el servidor backend esté corriendo\n');
        console.log('Para iniciar el servidor:');
        console.log('  cd backend');
        console.log('  npm start\n');
        process.exit(1);
    }
}

// Ejecutar verificación
verifyServer().catch(error => {
    console.error('❌ Error durante la verificación:', error);
    process.exit(1);
});
