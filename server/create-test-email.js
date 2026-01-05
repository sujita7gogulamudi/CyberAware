import nodemailer from 'nodemailer';

// Generate Ethereal Email test account
async function createTestAccount() {
  try {
    console.log('Creating Ethereal Email test account...');

    // Generate test SMTP service account from ethereal.email
    const testAccount = await nodemailer.createTestAccount();

    console.log('✅ Ethereal Email account created!');
    console.log('📧 Email:', testAccount.user);
    console.log('🔑 Password:', testAccount.pass);
    console.log('📮 SMTP Host:', testAccount.smtp.host);
    console.log('🔌 SMTP Port:', testAccount.smtp.port);
    console.log('🔒 Secure:', testAccount.smtp.secure);
    console.log('');
    console.log('🌐 Web Interface: https://ethereal.email/messages');
    console.log('');
    console.log('📝 Update your .env file with these credentials:');
    console.log(`GMAIL_USER=${testAccount.user}`);
    console.log(`GMAIL_APP_PASSWORD=${testAccount.pass}`);
    console.log('');
    console.log('⚠️  Note: These credentials are temporary and will expire.');

  } catch (error) {
    console.error('❌ Error creating test account:', error);
  }
}

createTestAccount();