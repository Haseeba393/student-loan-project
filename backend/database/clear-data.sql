-- Clear all data except users table
-- This will remove all loan applications, transactions, documents, and queries
-- Users table and its data will remain intact

USE gcuf_student_loan;

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear queries table
TRUNCATE TABLE queries;

-- Clear transactions table
TRUNCATE TABLE transactions;

-- Clear documents table
TRUNCATE TABLE documents;

-- Clear loan_applications table
TRUNCATE TABLE loan_applications;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify users table still has data
SELECT COUNT(*) as total_users FROM users;
SELECT id, name, email, role FROM users;
