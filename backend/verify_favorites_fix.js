const { pool } = require('./src/config/db');

async function verify() {
    try {
        console.log('Verifying producto_id types in favoritos and carrito...');
        const favRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'favoritos' AND column_name = 'producto_id'");
        const carRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'carrito' AND column_name = 'producto_id'");

        console.log(`favoritos.producto_id: ${favRes.rows[0].data_type}`);
        console.log(`carrito.producto_id: ${carRes.rows[0].data_type}`);

        if (favRes.rows[0].data_type.includes('character') && carRes.rows[0].data_type.includes('character')) {
            console.log('✅ Column types are correct (VARCHAR/TEXT)');
        } else {
            console.log('❌ Column types are INCORRECT');
        }

        process.exit(0);
    } catch (err) {
        console.error('Verification failed:', err);
        process.exit(1);
    }
}

verify();
