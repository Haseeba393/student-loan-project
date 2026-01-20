# GCUF Student Loan Program

A full-stack web application for managing student loan applications at Government College University Faisalabad (GCUF). This project includes a modern React frontend and a Node.js/Express backend with MySQL database.

## Features

### Public Features
- **Informational Landing Page** - Showcases the loan program with smooth scrolling sections
- **Eligibility Criteria** - Clear information about loan eligibility
- **Application Process** - Step-by-step guide on how to apply
- **Contact Form** - Submit queries to the financial aid office
- **Student Registration** - Sign up with GCUF email (@gcuf.edu.pk)
- **Student Login** - Secure authentication for students

### Student Portal
- **Loan Application Management** - Submit, view, and track loan applications
- **Application Status** - View pending, approved, and rejected applications
- **Transaction History** - View all transactions related to loans
- **Document Management** - View and download application documents
- **Profile Management** - Update personal and academic information

### Admin Portal
- **Dashboard** - Overview statistics (students, applications, transactions, queries)
- **User Management** - View and manage all student users
- **Loan Application Processing** - Approve or reject loan applications
- **Transaction Management** - Create and manage transactions
- **Query Management** - View and respond to contact form queries
- **Detailed Views** - Comprehensive information for all entities

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Modern Animations** - Smooth transitions and scrolling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Project Structure

```
student-loan-website/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth & error handling
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   ├── app.ts          # Express setup
│   │   └── server.ts       # Server entry
│   ├── database/           # Database schema
│   ├── scripts/            # Setup scripts
│   └── package.json
├── src/                     # Frontend React app
│   ├── components/         # React components
│   │   ├── admin/         # Admin components
│   │   ├── dashboard/     # Student dashboard components
│   │   └── ...            # Public components
│   ├── services/          # API service layer
│   └── main.tsx           # React entry
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd student-loan-website
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

### Database Setup

1. **Create MySQL Database**
   ```sql
   CREATE DATABASE gcuf_student_loan;
   ```

2. **Run Schema**
   ```bash
   mysql -u root -p gcuf_student_loan < backend/database/schema.sql
   ```

3. **Configure Environment Variables**
   
   Create `backend/.env`:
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

4. **Setup Default Users**
   ```bash
   cd backend
   npm run setup-users
   cd ..
   ```

   This creates:
   - **Admin**: `admin@gcuf.edu.pk` / `admin123`
   - **Test Student**: `test.student@gcuf.edu.pk` / `test123`

### Running the Application

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Backend runs on `http://localhost:5000`

2. **Start Frontend (in a new terminal)**
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

3. **Access the Application**
   - Open `http://localhost:5173` in your browser
   - Use the test credentials to login

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Key Endpoints

#### Authentication
- `POST /api/auth/signup` - Register student
- `POST /api/auth/login` - Login (student/admin)
- `GET /api/auth/profile` - Get profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

#### Loan Applications
- `POST /api/loan-applications` - Create application (student)
- `GET /api/loan-applications/my-applications` - Get my applications (student)
- `GET /api/loan-applications` - Get all (admin)
- `POST /api/loan-applications/:id/approve` - Approve (admin)
- `POST /api/loan-applications/:id/reject` - Reject (admin)

#### Transactions
- `GET /api/transactions/my-transactions` - Get my transactions (student)
- `GET /api/transactions` - Get all (admin)
- `POST /api/transactions` - Create (admin)

#### Queries
- `POST /api/queries` - Submit query (public)
- `GET /api/queries` - Get all (admin)
- `POST /api/queries/:id/reply` - Reply (admin)

#### Users (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user

#### Dashboard (Admin Only)
- `GET /api/dashboard` - Get statistics

See `backend/README.md` for complete API documentation.

## Development

### Frontend Development
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend Development
```bash
cd backend
npm run dev          # Start dev server with auto-reload
npm run build        # Build TypeScript
npm start            # Start production server
```

## Architecture

### Authentication & Authorization
- **JWT-based authentication** - Secure token-based auth
- **Role-based access control** - Student and Admin roles
- **Protected routes** - Middleware guards for API routes
- **Email domain validation** - Only @gcuf.edu.pk emails allowed

### Database Design
- **Normalized schema** - Proper foreign key relationships
- **Indexed queries** - Optimized for performance
- **Soft deletes** - Status-based deactivation
- **Audit trails** - Created/updated timestamps

### Frontend Architecture
- **Component-based** - Reusable React components
- **Service layer** - Centralized API calls
- **State management** - React hooks (useState, useEffect)
- **Error handling** - User-friendly error messages

## Security Features

- Password hashing with bcrypt
- JWT token expiration
- CORS configuration
- Input validation
- SQL injection prevention (parameterized queries)
- XSS protection

## Notes

- Default passwords should be changed in production
- JWT_SECRET should be strong and unique
- Use HTTPS in production
- Implement rate limiting for production
- Regular database backups recommended

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is created for GCUF semester project.

## Support

For issues or questions, contact the development team or refer to the documentation in `backend/README.md`.
