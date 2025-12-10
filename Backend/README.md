# MedicalCare Backend API

Professional healthcare platform backend built with Node.js, Express, and PostgreSQL.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Setup:**
   Create a `.env` file in the Backend directory with the following content:

   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=medicalcare_db
   DB_USER=postgres
   DB_PASSWORD=your_password_here
   DB_SSL=false

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   JWT_EXPIRE=7d

   # Server Configuration
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

3. **Database Setup:**
   Make sure PostgreSQL is running and create a database called `medicalcare_db`.

4. **Run Migrations:**
   ```bash
   npm run migrate-models
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

## 📚 API Documentation

Once the server is running, visit `http://localhost:5000/api-docs` for interactive API documentation.

## 🏗️ Project Structure

```
Backend/
├── config/           # Database configuration
├── controllers/      # Route controllers
├── models/          # Sequelize models
├── routes/          # API routes
├── migrations/      # Database migrations
├── utilities/       # Helper utilities
├── scripts/         # Database scripts
└── server.js        # Main server file
```

## 🔑 Available Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run migrate-models` - Run database migrations
- `npm run create-db` - Create database (if script exists)

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 📡 API Endpoints

### Authentication
- `POST /api/users` - Register new user
- `POST /api/users/login` - User login

### Users
- `GET /api/users` - List all users (Admin only)
- `PUT /api/users/:id` - Update user profile

### Appointments
- `GET /api/appointments` - Get user appointments
- `POST /api/appointments` - Create new appointment
- `PUT /api/appointments/:id` - Update appointment status

### Services
- `GET /api/services` - Get all medical services

### And more...

Visit the API documentation for complete endpoint reference.

## 🗄️ Database

The application uses PostgreSQL with Sequelize ORM. All models include proper relationships and constraints.

### Tables
- users
- user_addresses
- doctor_profiles
- services
- appointments
- medical_records
- payments
- reviews

## 🔒 Security

- JWT authentication
- Password hashing with Argon2
- CORS configuration
- Input validation
- SQL injection protection via Sequelize

## 📧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_NAME` | Database name | medicalcare_db |
| `DB_USER` | Database username | postgres |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `PORT` | Server port | 5000 |

## 🚀 Deployment

1. Set `NODE_ENV=production`
2. Update database credentials
3. Run migrations: `npm run migrate-models`
4. Start server: `npm start`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.
