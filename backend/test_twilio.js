require('dotenv').config();
const twilio = require('twilio');

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function testSMS() {
    console.log('🚀 Testing SMS delivery...');
    console.log('From:', process.env.TWILIO_PHONE_NUMBER);
    console.log('To: +573203652091');

    try {
        const message = await client.messages.create({
            body: 'Tu código de recuperación NovaX es: 1234567890 (PRUEBA)',
            from: process.env.TWILIO_PHONE_NUMBER,
            to: '+573203652091'
        });
        console.log('✅ Success! Message SID:', message.sid);
    } catch (e) {
        console.error('❌ FAILED ERROR:', e.message);
        console.error('Code:', e.code);
        console.error('More info:', e.moreInfo);
    }
}

testSMS();
