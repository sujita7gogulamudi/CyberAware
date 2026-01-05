# 🚀 CyberAware - Cybersecurity Training Platform

<div align="center">
  <img src="https://img.shields.io/badge/React-18.2.0-blue" alt="React"/>
  <img src="https://img.shields.io/badge/Node.js-18+-green" alt="Node.js"/>
  <img src="https://img.shields.io/badge/MongoDB-7+-green" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/TypeScript-5.0+-blue" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.0+-blue" alt="Tailwind"/>
</div>

<div align="center">
  <h3>Interactive Cybersecurity Training with AI-Powered Simulations</h3>
  <p>Learn cybersecurity through hands-on simulations, AI assistance, and real-world scenarios</p>
</div>

## ✨ Features

### 🔐 **Advanced Authentication System**
- **Email-based Registration** with OTP verification
- **JWT Authentication** with secure token management
- **Gmail SMTP Integration** for reliable email delivery
- **Role-based Access** (User/Admin)

### 🎯 **Interactive Training Modules**
- **Email Phishing** simulations
- **SMS Scams** detection
- **QR Code** security awareness
- **Social Media** threats
- **MITM Attacks** understanding
- **Incident Response** training
- **Ransomware** awareness
- **BitB (Browser-in-the-Browser)** attacks

### 🤖 **AI-Powered Assistance**
- **Gemini AI Integration** for intelligent responses
- **Context-aware** cybersecurity guidance
- **Real-time** threat analysis
- **Personalized** learning recommendations

### 📊 **Comprehensive Dashboard**
- **Performance Analytics** and progress tracking
- **Scenario Statistics** and completion rates
- **Interactive Charts** and visualizations
- **Achievement System** with scoring

### 🎮 **Multiplayer Features**
- **Real-time Collaboration** on scenarios
- **WebSocket Integration** for live updates
- **Session Management** for group training

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Recharts** for data visualization

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Nodemailer** for email services
- **Socket.io** for real-time features

### AI & External Services
- **Google Gemini AI** for intelligent responses
- **Gmail SMTP** for email delivery

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (local or cloud instance)
- **Gmail Account** with 2FA enabled
- **Git** for version control

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd CyberAware_Download
```

### 2. Frontend Setup
```bash
# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Add your Gemini API key to .env.local
echo "GEMINI_API_KEY=your-gemini-api-key-here" >> .env.local

# Start development server
npm run dev
```

### 3. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Update .env with your credentials (see Configuration section)

# Seed the database
npm run seed

# Start the server
npm run dev
```

## ⚙️ Configuration

### Frontend (.env.local)
```env
GEMINI_API_KEY=your-gemini-api-key-here
VITE_BACKEND_URL=http://localhost:4000
```

### Backend (server/.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/cyberaware

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Gmail Configuration
GMAIL_USER=your-gmail@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password

# Server Port
PORT=4000
```

### Gmail Setup for OTP Emails

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to [Google Account Settings](https://myaccount.google.com/)
   - Security → 2-Step Verification → App passwords
   - Select "Mail" → "Other (custom name)" → Enter "CyberAware"
   - Copy the 16-character password
3. **Update server/.env** with your credentials

## 📖 Usage

### User Registration
1. Visit the application
2. Click "Sign Up"
3. Enter your email address
4. Check your email for OTP
5. Enter the 6-digit code to complete registration

### Training Scenarios
1. Log in to your account
2. Browse available training modules
3. Select a scenario to practice
4. Follow the interactive prompts
5. Receive AI-powered feedback

### Multiplayer Sessions
1. Create or join a multiplayer session
2. Collaborate with other users
3. Work together on complex scenarios
4. Track group progress

## 🔌 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register/init
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Verify OTP
```http
POST /api/auth/register/verify
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "user@example.com",
  "password": "securepassword"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <jwt-token>
```

### Training Endpoints

#### Get Scenarios
```http
GET /api/scenarios?type=EMAIL&count=10
Authorization: Bearer <jwt-token>
```

#### Submit Training Session
```http
POST /api/training/submit
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "scenarioId": "scenario-id",
  "answers": [...],
  "score": 85
}
```

## 🏗️ Project Structure

```
CyberAware_Download/
├── components/                 # React components
│   ├── screens/               # Page components
│   ├── simulations/           # Training modules
│   └── ui/                    # Reusable UI components
├── contexts/                  # React contexts
├── services/                  # API services
├── server/                    # Backend application
│   ├── models/               # MongoDB models
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   └── middleware/           # Express middleware
├── public/                    # Static assets
└── types.ts                   # TypeScript definitions
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Use TypeScript for type safety
- Follow React best practices
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** for intelligent cybersecurity guidance
- **MongoDB** for reliable data storage
- **React Community** for excellent development tools
- **Open Source Contributors** for their valuable contributions

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the maintainers

---

<div align="center">
  <p>Built with ❤️ for cybersecurity education</p>
  <p>
    <a href="#features">Features</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#api-documentation">API Docs</a> •
    <a href="#contributing">Contributing</a>
  </p>
</div>
