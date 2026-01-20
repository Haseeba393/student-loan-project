# Database Management Scripts

## Available Scripts

### 1. Clear Database (Keep Users)

This script clears all data from the database except the users table. It will remove:
- All loan applications
- All transactions
- All documents
- All queries

**Users table and all user data will be preserved.**

#### Using SQL Script:
```bash
mysql -u root -p gcuf_student_loan < database/clear-data.sql
```

#### Using Node.js Script:
```bash
cd backend
npm run clear-db
```

### 2. Setup Default Users

Creates default admin and test student users with hashed passwords:
```bash
cd backend
npm run setup-users
```

This creates:
- **Admin**: `admin@gcuf.edu.pk` / `admin123`
- **Test Student**: `test.student@gcuf.edu.pk` / `test123`

### 3. Reset Everything (Clear + Setup Users)

To completely reset the database:
```bash
cd backend
npm run clear-db
npm run setup-users
```

## New User Signup Behavior

When a new user signs up:
- ✅ Only a user record is created
- ✅ No loan applications are created
- ✅ No transactions are created
- ✅ No documents are created
- ✅ User starts with a clean slate

This is the default behavior - the signup process only creates the user account.

## Database Schema

The database has the following tables:
1. **users** - User accounts (students and admin)
2. **loan_applications** - Loan application records
3. **documents** - Documents attached to loan applications
4. **transactions** - Financial transactions
5. **queries** - Contact form submissions

Foreign keys ensure data integrity:
- Documents are deleted when loan applications are deleted
- Transactions are deleted when loan applications or users are deleted
- Loan applications are deleted when users are deleted (ON DELETE CASCADE)

## Important Notes

⚠️ **Warning**: The `clear-db` script will permanently delete all loan applications, transactions, documents, and queries. This action cannot be undone.

✅ The users table is always preserved when using the clear script.

📝 For production, consider creating database backups before running clear scripts.
