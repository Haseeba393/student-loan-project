import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gcuf_student_loan',
});

const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 10);
};

const setupDefaultUsers = async () => {
  try {
    console.log('Setting up default users...');

    // Hash passwords
    const adminPassword = await hashPassword('admin123');
    const testStudentPassword = await hashPassword('test123');

    // Insert or update admin user
    await pool.execute(
      `INSERT INTO users (name, email, password, role, status) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password = VALUES(password), status = 'active'`,
      ['Admin User', 'admin@gcuf.edu.pk', adminPassword, 'admin', 'active']
    );

    // Insert or update test student
    await pool.execute(
      `INSERT INTO users (name, email, password, student_id, role, program, semester, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password = VALUES(password), status = 'active'`,
      ['Test Student', 'test.student@gcuf.edu.pk', testStudentPassword, 'GCUF-2024-001', 'student', 'BS Computer Science', '6', 'active']
    );

    console.log('✅ Default users created successfully!');
    console.log('\n📋 Default Credentials:');
    console.log('Admin:');
    console.log('  Email: admin@gcuf.edu.pk');
    console.log('  Password: admin123');
    console.log('\nStudent:');
    console.log('  Email: test.student@gcuf.edu.pk');
    console.log('  Password: test123');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up default users:', error);
    process.exit(1);
  }
};

setupDefaultUsers();
