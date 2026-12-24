const { getProducts } = require('./src/controllers/product.controller');

// Mock req/res
const req = {};
const res = {
    json: (data) => console.log('RESPONSE:', JSON.stringify(data, null, 2)),
    status: (code) => {
        console.log('STATUS:', code);
        return res;
    }
};

async function test() {
    console.log('Starting standalone controller test...');
    try {
        await getProducts(req, res);
    } catch (err) {
        console.error('CRASH DETECTED IN Standalone Test:');
        console.error(err.message);
        console.error(err.stack);
    }
}

test();
