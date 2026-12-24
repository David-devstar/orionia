require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const mailOptions = {
            from: `"OrionIA Cloud Security" <${process.env.SMTP_USER}>`,
            to: process.env.SMTP_USER, // Send to itself
            subject: 'Test Email',
            text: 'This is a test email.'
        };

        console.log("Sending email with", process.env.SMTP_USER, process.env.SMTP_PASS);
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent successfully:", info.messageId);
    } catch(e) {
        console.error("Error sending email:", e);
    }
}
testEmail();
