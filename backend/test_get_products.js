const axios = require('axios');

async function testGetProducts() {
    try {
        const response = await axios.get('http://localhost:8001/api/products');
        const customProducts = response.data.customProducts;
        console.log('Custom Products Count:', customProducts.length);
        console.log('Last Custom Product:', customProducts[customProducts.length - 1]);
    } catch (error) {
        console.error('Error fetching products:', error.message);
    }
}

testGetProducts();
