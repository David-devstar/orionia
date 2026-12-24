const axios = require('axios');

async function testHeartbeat() {
    try {
        const response = await axios.get('http://localhost:8001/api/products-test');
        console.log('HEARTBEAT SUCCESS:', response.data);
    } catch (error) {
        console.error('HEARTBEAT FAILED:', error.message);
        if (error.response) console.log('Status code:', error.response.status);
    }
}

testHeartbeat();
