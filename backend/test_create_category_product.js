const axios = require('axios');

async function testCreateProduct() {
    try {
        const payload = {
            title: "Test Category Product",
            price: 500,
            features: "Testing category save",
            image: "test_image",
            category: "adulto"
        };

        console.log('Sending payload:', payload);

        const response = await axios.post('http://localhost:8001/api/products/create', payload);
        console.log('Response:', response.data);

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
        }
    }
}

testCreateProduct();
