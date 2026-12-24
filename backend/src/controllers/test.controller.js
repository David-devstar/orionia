// Test controller functions (simplified - no database required)

const getTestMessage = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'OrionIA API is working perfectly!',
            data: {
                timestamp: new Date().toISOString(),
                environment: process.env.NODE_ENV || 'development',
                server: 'Express.js',
                database: {
                    status: 'disabled',
                    message: 'Database connection disabled for testing'
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error in test controller',
            error: error.message
        });
    }
};

const getHealthStatus = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            status: 'healthy',
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            timestamp: new Date().toISOString(),
            database: 'disabled',
            version: '1.0.0'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Health check failed',
            error: error.message
        });
    }
};

module.exports = {
    getTestMessage,
    getHealthStatus
};