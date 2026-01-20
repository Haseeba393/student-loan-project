import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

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

const clearDatabase = async () => {
  try {
    console.log('⚠️  Clearing database (keeping users)...\n');

    const connection = await pool.getConnection();

    try {
      // Disable foreign key checks
      await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

      // Clear queries
      await connection.execute('TRUNCATE TABLE queries');
      console.log('✅ Cleared queries table');

      // Clear transactions
      await connection.execute('TRUNCATE TABLE transactions');
      console.log('✅ Cleared transactions table');

      // Clear documents
      await connection.execute('TRUNCATE TABLE documents');
      console.log('✅ Cleared documents table');

      // Clear loan_applications
      await connection.execute('TRUNCATE TABLE loan_applications');
      console.log('✅ Cleared loan_applications table');

      // Re-enable foreign key checks
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

      // Verify users still exist
      const [userRows] = await connection.execute('SELECT COUNT(*) as count FROM users');
      const userCount = (userRows as any[])[0].count;
      console.log(`\n✅ Users table preserved: ${userCount} user(s) remaining\n`);

      // Show remaining users
      const [users] = await connection.execute('SELECT id, name, email, role FROM users');
      console.log('Remaining users:');
      (users as any[]).forEach((user: any) => {
        console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
      });

      console.log('\n✅ Database cleared successfully!');
    } finally {
      connection.release();
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

clearDatabase();
