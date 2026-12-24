const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URI,
    // Alternative individual configuration
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'novax_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres12345',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const connectDB = async () => {
    try {
        const client = await pool.connect();
        console.log('✅ PostgreSQL Connected successfully to novax_db');

        // Test the connection
        const result = await client.query('SELECT NOW()');
        console.log('📅 Database time:', result.rows[0].now);

        // Check if database exists and show connection details
        const dbInfo = await client.query('SELECT current_database(), current_user');
        console.log('🗄️  Connected to database:', dbInfo.rows[0].current_database);
        console.log('👤 Connected as user:', dbInfo.rows[0].current_user);

        client.release();
    } catch (error) {
        console.error('❌ Error connecting to PostgreSQL:', error.message);
        console.log('🔧 Please ensure PostgreSQL is running and novax_db database exists');
        console.log('📋 Connection details: postgres:postgres12345@localhost:5432/novax_db');
        // Don't exit process, just log the error
        console.log('⚠️  Continuing without database connection...');
    }
};

module.exports = { connectDB, pool };