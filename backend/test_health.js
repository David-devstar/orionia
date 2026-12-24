const axios = require('axios');

async function testHealth() {
    try {
        const response = await axios.get('http://localhost:8001/');
        console.log('HEALTH CHECK SUCCESS:', response.data);
    } catch (error) {
        console.error('HEALTH CHECK FAILED:', error.message);
    }
}

testHealth();
