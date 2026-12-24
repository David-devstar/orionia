const nodemailer = require('nodemailer');
require('dotenv').config();

async function test() {
    console.log('--- SMTP DEBUG TEST ---');
    console.log('User:', process.env.SMTP_USER);
    console.log('Pass:', process.env.SMTP_PASS ? '********' : 'MISSING');

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    try {
        console.log('⏳ Verifying connection...');
        await transporter.verify();
        console.log('✅ Connection verified successfully!');

        console.log('⏳ Sending test email...');
        const info = await transporter.sendMail({
            from: `"NovaX Test" <${process.env.SMTP_USER}>`,
            to: process.env.SMTP_USER, // Send to self
            subject: 'Test SMTP NovaX',
            text: 'Si recibes esto, la configuración es correcta.'
        });
        console.log('✅ Email sent! MessageId:', info.messageId);
    } catch (error) {
        console.error('❌ FAILED:', error);
    }
}

test();
