# GCUF Student Loan Backend API

Backend API for the GCUF Student Loan Program built with Express.js, TypeScript, and MySQL.

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Database

1. Create a MySQL database:

```sql
CREATE DATABASE gcuf_student_loan;
```

2. Run the schema file to create all tables:

```bash
mysql -u root -p gcuf_student_loan < database/schema.sql
```

Or manually run the SQL file in your MySQL client.

### 3. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Update the `.env` file with your database credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=gcuf_student_loan

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

FRONTEND_URL=http://localhost:5173
```

### 4. Create Default Users

The schema includes default test users:

**Admin User:**
- Email: `admin@gcuf.edu.pk`
- Password: You'll need to hash a password. You can use this script or create a user through the API.

**Test Student:**
- Email: `test.student@gcuf.edu.pk`
- Password: You'll need to hash a password. You can use this script or signup through the API.

To set passwords manually, you can use bcrypt to hash them, or use the signup/login API endpoints.

### 5. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

The server will run on `http://localhost:5000` (or the port specified in `.env`).

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new student
- `POST /api/auth/login` - Login (student or admin)
- `GET /api/auth/profile` - Get current user profile (protected)
- `PUT /api/auth/profile` - Update current user profile (protected)
- `GET /api/auth/verify` - Verify JWT token (protected)

### Loan Applications

- `POST /api/loan-applications` - Create a new loan application (student)
- `GET /api/loan-applications/my-applications` - Get my applications (student)
- `GET /api/loan-applications/:id` - Get application details (student/admin)
- `GET /api/loan-applications` - Get all applications (admin)
- `POST /api/loan-applications/:id/approve` - Approve application (admin)
- `POST /api/loan-applications/:id/reject` - Reject application (admin)

### Transactions

- `GET /api/transactions/my-transactions` - Get my transactions (student)
- `GET /api/transactions/:id` - Get transaction details (student/admin)
- `GET /api/transactions` - Get all transactions (admin)
- `POST /api/transactions` - Create a new transaction (admin)

### Queries (Contact Form)

- `POST /api/queries` - Submit a contact form query (public)
- `GET /api/queries` - Get all queries (admin)
- `GET /api/queries/:id` - Get query details (admin)
- `POST /api/queries/:id/reply` - Reply to a query (admin)
- `PATCH /api/queries/:id/status` - Update query status (admin)

### Users (Admin Only)

- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user details (admin)
- `PUT /api/users/:id` - Update user (admin)

### Dashboard (Admin Only)

- `GET /api/dashboard` - Get dashboard statistics (admin)

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

## Default Test Credentials

After setting up the database and hashing passwords, you can use:

**Admin:**
- Email: `admin@gcuf.edu.pk`
- Password: (Set via API or database)

**Test Student:**
- Email: `test.student@gcuf.edu.pk`
- Password: (Set via API or database)

**Note:** You can create users through the signup API or directly in the database. Make sure to hash passwords using bcrypt.

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files (database, etc.)
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Custom middleware (auth, error handling)
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── database/            # Database schema and migrations
├── dist/                # Compiled JavaScript (generated)
└── package.json
```

## Development

The project uses:
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MySQL2** - Database driver
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Security Notes

- Change the `JWT_SECRET` in production
- Use environment variables for sensitive data
- Implement rate limiting in production
- Use HTTPS in production
- Validate and sanitize all inputs
