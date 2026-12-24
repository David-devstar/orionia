const axios = require('axios');

async function test() {
    try {
        console.log('Testing PUT /api/personal-info/email...');
        const response = await axios.put('http://localhost:8001/api/personal-info/email', 
            { newEmail: 'test@orionia.com' },
            { headers: { 'Authorization': 'Bearer test-token' } }
        );
        console.log('Response:', response.data);
    } catch (error) {
        if (error.response) {
            console.log('Error Status:', error.response.status);
            console.log('Error Data:', error.response.data);
        } else {
            console.log('Error:', error.message);
        }
    }
}

test();
