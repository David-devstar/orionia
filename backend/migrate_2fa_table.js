const { pool } = require('./src/config/db');

async function migrate() {
    try {
        console.log('Starting migration for VerificacionPasos...');
        
        // 1. Alter Verificacion column to be nullable
        await pool.query(`
            ALTER TABLE "VerificacionPasos" 
            ALTER COLUMN "Verificacion" DROP NOT NULL
        `);
        console.log('Modified "Verificacion" to be nullable.');

        // 2. Add Id_Usuario column
        try {
            await pool.query(`
                ALTER TABLE "VerificacionPasos" 
                ADD COLUMN "Id_Usuario" INTEGER REFERENCES register(id) ON DELETE CASCADE
            `);
            console.log('Added "Id_Usuario" foreign key column.');
        } catch (err) {
            if (err.code === '42701') {
                console.log('"Id_Usuario" column already exists.');
            } else {
                throw err;
            }
        }

        // 3. Add Secreto column
        try {
            await pool.query(`
                ALTER TABLE "VerificacionPasos" 
                ADD COLUMN "Secreto" TEXT
            `);
            console.log('Added "Secreto" column.');
        } catch (err) {
            if (err.code === '42701') {
                console.log('"Secreto" column already exists.');
            } else {
                throw err;
            }
        }

        // 4. Add Activo column
        try {
            await pool.query(`
                ALTER TABLE "VerificacionPasos" 
                ADD COLUMN "Activo" BOOLEAN DEFAULT FALSE
            `);
            console.log('Added "Activo" column.');
        } catch (err) {
            if (err.code === '42701') {
                console.log('"Activo" column already exists.');
            } else {
                throw err;
            }
        }

        // 5. Add unique constraint on Id_Usuario so there is only one 2FA record per user
        try {
            await pool.query(`
                ALTER TABLE "VerificacionPasos" 
                ADD CONSTRAINT unique_user_2fa UNIQUE ("Id_Usuario")
            `);
            console.log('Added unique constraint on "Id_Usuario".');
        } catch (err) {
            if (err.code === '42710') {
                console.log('Unique constraint already exists.');
            } else {
                throw err;
            }
        }

        console.log('✅ Migration completed successfully!');
    } catch (e) {
        console.error('❌ Migration failed:', e);
    } finally {
        pool.end();
    }
}

migrate();
