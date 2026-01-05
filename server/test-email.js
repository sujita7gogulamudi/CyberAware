import dotenv from 'dotenv';
import { sendOTPEmail } from './services/emailService.js';

dotenv.config();

async function testGmail() {
  console.log('Testing Gmail OTP sending...');
  console.log('Gmail User:', process.env.GMAIL_USER);
  console.log('App Password exists:', !!process.env.GMAIL_APP_PASSWORD);

  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.error('❌ Gmail credentials not set in .env file');
    console.log('Please update your .env file with:');
    console.log('GMAIL_USER=your-gmail@gmail.com');
    console.log('GMAIL_APP_PASSWORD=your-16-char-app-password');
    return;
  }

  const result = await sendOTPEmail(process.env.GMAIL_USER, '123456');
  if (result) {
    console.log('✅ Email sent successfully! Check your Gmail inbox.');
  } else {
    console.log('❌ Email sending failed. Check the error above.');
  }
}

testGmail();