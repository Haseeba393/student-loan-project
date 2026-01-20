import pool from '../config/database';

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  student_id?: string;
  role: 'student' | 'admin';
  program?: string;
  semester?: string;
  phone?: string;
  cnic?: string;
  address?: string;
  cgpa?: number;
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

export const UserModel = {
  async findByEmail(email: string): Promise<User | null> {
    const [rows] = await pool.execute<User[]>(
      'SELECT id, name, email, password, student_id, role, program, semester, phone, cnic, address, cgpa, status, created_at, updated_at FROM users WHERE email = ?',
      [email]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findById(id: number): Promise<User | null> {
    const [rows] = await pool.execute<User[]>(
      'SELECT id, name, email, student_id, role, program, semester, phone, cnic, address, cgpa, status, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async create(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, student_id, role, program, semester, phone, cnic, address, cgpa, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userData.name,
        userData.email,
        userData.password,
        userData.student_id || null,
        userData.role,
        userData.program || null,
        userData.semester || null,
        userData.phone || null,
        userData.cnic || null,
        userData.address || null,
        userData.cgpa || null,
        userData.status,
      ]
    );
    return (result as any).insertId;
  },

  async update(id: number, userData: Partial<User>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(userData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return (result as any).affectedRows > 0;
  },

  async findAll(limit: number = 100, offset: number = 0): Promise<User[]> {
    const [rows] = await pool.execute<User[]>(
      'SELECT id, name, email, student_id, role, program, semester, phone, cnic, address, cgpa, status, created_at, updated_at FROM users WHERE role = "student" ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  },

  async getStats(): Promise<{ total: number; active: number; totalLoans: number }> {
    const [totalRows] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE role = "student"');
    const [activeRows] = await pool.execute('SELECT COUNT(*) as count FROM users WHERE role = "student" AND status = "active"');
    
    const total = (totalRows as any[])[0].count;
    const active = (activeRows as any[])[0].count;
    
    const [loanRows] = await pool.execute(`
      SELECT COALESCE(SUM(amount), 0) as total FROM loan_applications 
      WHERE status = 'approved'
    `);
    const totalLoans = (loanRows as any[])[0].total || 0;

    return { total, active, totalLoans };
  },
};
