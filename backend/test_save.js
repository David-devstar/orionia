const fetch = require('node-fetch');

async function testSave() {
    try {
        console.log('🧪 Probando guardar información personal...');

        const data = {
            nombre_completo: 'David Mauricio Neira Santamaría',
            email: 'david.neira97@outlook.com',
            telefono: '+57 (310) 456-7890',
            ubicacion: 'Bogotá, Colombia',
            cargo: 'CEO & Fundador de NovaX',
            foto_perfil: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        };

        console.log('📤 Enviando datos:', {
            ...data,
            foto_perfil: data.foto_perfil ? 'Base64 data...' : null
        });

        const response = await fetch('http://localhost:8001/api/personal-info', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        console.log('📥 Respuesta del servidor:');
        console.log('Status:', response.status);
        console.log('Body:', JSON.stringify(result, null, 2));

        if (result.success) {
            console.log('✅ Guardado exitoso!');
        } else {
            console.log('❌ Error:', result.message);
            if (result.error) {
                console.log('Detalles del error:', result.error);
            }
        }

    } catch (error) {
        console.error('❌ Error en la prueba:', error.message);
    }
}

testSave();
