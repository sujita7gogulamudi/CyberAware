import nodemailer from 'nodemailer';

// Create Gmail transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
    // Gmail specific settings
    secure: true,
    port: 465,
  });
};

// For development/testing - use Ethereal Email
// Visit https://ethereal.email/ to get free test credentials
// This service captures all emails and shows them in a web interface

// Generate 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
export const sendOTPEmail = async (email, otp) => {
  try {
    console.log('Sending OTP email to:', email);

    const transporter = createTransporter();

    const mailOptions = {
      from: `"CyberAware" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'CyberAware - Email Verification OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">CyberAware Email Verification</h2>
          <p>Hello,</p>
          <p>Thank you for registering with CyberAware. Your verification code is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #1f2937; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this verification, please ignore this email.</p>
          <p>Best regards,<br>CyberAware Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending OTP email:', error.message);
    console.error('Error code:', error.code);
    return false;
  }
};