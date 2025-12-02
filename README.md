# UKK Management System

A comprehensive web application for managing Uji Kompetensi Keahlian (UKK) administrative workflows in Indonesian SMK schools. Built with modern technologies focusing on security, scalability, and user experience.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Testing](#testing)
- [Security](#security)
- [Contributing](#contributing)

## ✨ Features

### Student Features
- **Self-Registration**: Complete registration with personal and academic information
- **Document Upload**: Upload required documents (PDF, JPG, PNG)
- **Status Tracking**: Real-time registration status monitoring
- **QR Code**: Generate and download participant cards with QR codes
- **Announcements**: View published announcements and results

### Committee Features
- **Application Review**: List and filter student registrations
- **Verification**: Approve, verify, or reject applications with notes
- **Scheduling**: Create exam sessions and assign students
- **Session Management**: Manage rooms, time slots, and capacities

### Admin Features
- **User Management**: Full CRUD operations for users (Admin, Committee, Student)
- **Announcement Management**: Create, publish, and manage announcements
- **CSV Import**: Bulk import results from CSV files
- **Reports & Export**: Generate statistics and export data (CSV, Excel, PDF)
- **Audit Logs**: Track all system activities

### System Features
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Role-Based Access Control**: Three user roles with specific permissions
- **File Storage**: Configurable storage (Local, Supabase, Firebase)
- **PWA Support**: Progressive Web App with offline capabilities
- **Dark Mode**: System-wide dark mode support
- **Responsive Design**: Mobile-first responsive interface
- **Real-time Updates**: Live status updates and notifications

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 15+
- **ORM**: Knex.js
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: Joi
- **File Upload**: Multer
- **QR Generation**: qrcode, pdfkit
- **Excel/CSV**: exceljs, csv-parser
- **Job Queue**: Bull + Redis
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Routing**: React Router v6
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **QR Display**: qrcode.react

### DevOps & Tools
- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Reverse Proxy**: Nginx
- **Process Manager**: PM2
- **Version Control**: Git

## 🏗 System Architecture

```
┌─────────────────┐
│   React App     │ ← Frontend (Vite + React + TailwindCSS)
│   (Port 5173)   │
└────────┬────────┘
         │ HTTP/REST
         ↓
┌─────────────────┐
│  Express API    │ ← Backend (Node.js + Express)
│   (Port 5000)   │
└────────┬────────┘
         │
    ┌────┴────┬─────────────┐
    ↓         ↓             ↓
┌────────┐ ┌──────┐  ┌──────────┐
│PostreSQL│ │ Redis│  │  Storage │
│(Port 5432)│(6379)│  │Local/Cloud│
└─────────┘ └──────┘  └──────────┘
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **PostgreSQL** >= 15.x ([Download](https://www.postgresql.org/download/))
- **Redis** >= 7.x ([Download](https://redis.io/download))
- **Git** ([Download](https://git-scm.com/downloads))
- **Docker & Docker Compose** (Optional, for containerized setup)

## 🚀 Quick Start

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/ukk-management-system.git
cd ukk-management-system

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec api npm run migrate

# Seed database with sample data
docker-compose exec api npm run seed

# Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:5000
# API Docs: http://localhost:5000/api/docs
```

**Default Credentials:**
- Admin: `admin@ukk.test` / `password123`
- Committee: `committee1@ukk.test` / `password123`
- Student: `student1@test.com` / `password123`

## 💻 Installation

### Manual Setup

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ukk-management-system.git
cd ukk-management-system
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Run database migrations
npm run migrate

# Seed database (optional)
npm run seed

# Start development server
npm run dev
```

#### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with backend URL
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Start development server
npm run dev
```

## ⚙️ Configuration

### Backend Environment Variables

Create `backend/.env`:

```env
# Application
NODE_ENV=development
PORT=5000
APP_NAME=UKK Management System
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/ukk_management
DB_HOST=localhost
DB_PORT=5432
DB_USER=username
DB_PASSWORD=password
DB_NAME=ukk_management

# JWT Secrets (Change in production!)
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Storage Configuration
STORAGE_PROVIDER=local
# Options: local | supabase | firebase

# Local Storage
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# Supabase Storage (if using)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_BUCKET=ukk-files

# Firebase Storage (if using)
FIREBASE_PROJECT_ID=your-firebase-project
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_BUCKET=your-project.appspot.com

# Redis (for Bull queues)
REDIS_HOST=localhost
REDIS_PORT=6379

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Logging
LOG_LEVEL=info
```

### Frontend Environment Variables

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🗄 Database Setup

### Create Database

```bash
# Using psql
psql -U postgres

CREATE DATABASE ukk_management;
CREATE USER ukk_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ukk_management TO ukk_user;

# Exit psql
\q
```

### Run Migrations

```bash
cd backend
npm run migrate
```

### Seed Sample Data

```bash
npm run seed
```

This creates:
- 1 Admin user
- 2 Committee users
- 30 Sample student registrations
- 3 Rooms
- 2 Sessions
- 2 Announcements

## 📚 API Documentation

### Swagger UI

Access interactive API documentation:
```
http://localhost:5000/api/docs
```

### Postman Collection

Import the Postman collection from `backend/postman_collection.json`

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new student
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

#### Users (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

#### Registrations
- `GET /api/registrations` - List registrations (with filters)
- `GET /api/registrations/:id` - Get registration details
- `PATCH /api/registrations/:id/status` - Update status
- `GET /api/registrations/:id/qrcode` - Get QR code
- `GET /api/registrations/:id/participant-card` - Download PDF card

#### File Uploads
- `POST /api/uploads` - Upload file
- `GET /api/uploads/:id` - Download file

#### Sessions
- `POST /api/sessions` - Create session
- `GET /api/sessions` - List sessions
- `POST /api/sessions/:id/assign` - Assign students to session
- `GET /api/sessions/:id/participants` - Get session participants
- `POST /api/sessions/:id/batch-qrcode` - Generate batch QR cards (ZIP)

#### Announcements
- `POST /api/announcements` - Create announcement
- `GET /api/announcements` - List announcements
- `POST /api/announcements/import` - Import results from CSV

#### Reports
- `GET /api/reports/summary` - Get statistics
- `GET /api/reports/registrations/export?format=csv|xlsx` - Export data

## 🚢 Deployment

### Option 1: Deploy to Render

1. **Create Account** at [render.com](https://render.com)

2. **Deploy Backend**:
   - Create new Web Service
   - Connect GitHub repository
   - Build Command: `cd backend && npm install && npm run migrate`
   - Start Command: `cd backend && npm start`
   - Add environment variables from `.env.example`

3. **Deploy Frontend**:
   - Create new Static Site
   - Build Command: `cd frontend && npm install && npm run build`
   - Publish Directory: `frontend/dist`
   - Add environment variable: `VITE_API_URL=https://your-backend-url.onrender.com/api`

### Option 2: Deploy to Railway

1. **Create Account** at [railway.app](https://railway.app)

2. **Deploy Backend**:
   ```bash
   railway login
   railway init
   railway up
   ```

3. **Add PostgreSQL**:
   ```bash
   railway add postgresql
   ```

4. **Deploy Frontend**: Use Railway's static site hosting or Vercel/Netlify

### Option 3: VPS with Docker

```bash
# On your VPS (Ubuntu 22.04)

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose

# Clone repository
git clone https://your-repo-url
cd ukk-management-system

# Create .env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit environment variables
nano backend/.env
nano frontend/.env

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec api npm run migrate

# Setup Nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/ukk-system
```

**Nginx Configuration**:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/ukk-system /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 4: PM2 (Without Docker)

```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start npm --name "ukk-api" -- start

# Build and serve frontend
cd ../frontend
npm run build
pm2 serve dist 5173 --name "ukk-frontend" --spa

# Save PM2 configuration
pm2 save
pm2 startup
```

## 🧪 Testing

### Run Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- tests/auth.test.js
```

### Test Coverage Goals
- **Unit Tests**: > 80%
- **Integration Tests**: Key workflows
- **E2E Tests**: Critical user paths

### Example Test Output
```
PASS  tests/auth.test.js
  Auth API
    POST /api/auth/register
      ✓ should register a new student successfully (245ms)
      ✓ should fail with duplicate email (123ms)
      ✓ should fail with invalid data (98ms)
    POST /api/auth/login
      ✓ should login successfully with correct credentials (156ms)
      ✓ should fail with incorrect password (89ms)

Test Suites: 4 passed, 4 total
Tests:       12 passed, 12 total
Time:        8.234s
```

## 🔒 Security

### Implemented Security Measures

1. **Authentication & Authorization**
   - JWT with access + refresh tokens
   - Password hashing with bcrypt (cost factor 12)
   - Role-based access control (RBAC)
   - Token refresh mechanism
   - httpOnly cookies for refresh tokens

2. **Input Validation**
   - Joi schema validation for all inputs
   - File type and size restrictions
   - SQL injection prevention (parameterized queries)
   - XSS protection (input sanitization)

3. **Security Headers**
   - Helmet.js for security headers
   - CORS configuration
   - Content Security Policy (CSP)
   - X-Frame-Options, X-Content-Type-Options

4. **Rate Limiting**
   - Global rate limiting (100 req/15min)
   - Auth endpoints rate limiting (5 req/15min)
   - IP-based throttling

5. **File Upload Security**
   - MIME type validation
   - File size limits (5MB default)
   - Virus scanning recommendation (ClamAV)
   - Secure file storage paths

6. **Database Security**
   - Prepared statements (Knex.js)
   - Database connection pooling
   - Encrypted connections (SSL)
   - Regular backups

### Security Best Practices

```bash
# Change default secrets
JWT_ACCESS_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)

# Use environment-specific configurations
NODE_ENV=production

# Enable HTTPS in production
# Use strong database passwords
# Regular security audits
npm audit
npm audit fix

# Keep dependencies updated
npm update
npm outdated
```

## 📝 Project Structure

```
ukk-management-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── knexfile.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── registrationController.js
│   │   │   └── fileController.js
│   │   ├── middlewares/
│   │   │   ├── auth.js
│   │   │   └── validator.js
│   │   ├── migrations/
│   │   │   └── 202401010001_create_tables.js
│   │   ├── models/
│   │   ├── routes/
│   │   │   ├── index.js
│   │   │   ├── authRoutes.js
│   │   │   └── registrationRoutes.js
│   │   ├── seeds/
│   │   │   └── 01_seed_data.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── storageService.js
│   │   │   └── qrService.js
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   └── responses.js
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── registration.test.js
│   │   └── setup.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   └── service-worker.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── student/
│   │   │   ├── committee/
│   │   │   └── admin/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   └── authStore.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── README.md
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
├── docker-compose.prod.yml
└── README.md
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Team

- **Developer**: Your Name
- **Project Type**: MVP / Full-Stack Application
- **Purpose**: UKK Management System for Indonesian SMK

## 📞 Support

For support, email support@ukk-system.com or create an issue on GitHub.

## 🎯 Roadmap

### Phase 1 (MVP) ✅
- [x] User authentication and authorization
- [x] Student registration workflow
- [x] Committee verification
- [x] File upload system
- [x] QR code generation
- [x] Basic reporting

### Phase 2 (Future)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Online assessment module
- [ ] Video interview integration
- [ ] Multi-language support
- [ ] Advanced reporting with charts

## 🙏 Acknowledgments

- Express.js team
- React team
- Tailwind CSS team
- PostgreSQL community
- All open-source contributors

---

**Built with ❤️ for Indonesian SMK Education**