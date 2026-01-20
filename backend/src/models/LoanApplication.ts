import pool from '../config/database';

export interface LoanApplication {
  id: number;
  user_id: number;
  application_id: string;
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  admin_notes?: string;
  submitted_at: Date;
  reviewed_at?: Date;
  reviewed_by?: number;
  created_at: Date;
  updated_at: Date;
}

export interface LoanDocument {
  id: number;
  loan_application_id: number;
  name: string;
  type: string;
  size?: string;
  file_path?: string;
  uploaded_at: Date;
}

export const LoanApplicationModel = {
  async create(applicationData: Omit<LoanApplication, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    const [result] = await pool.execute(
      `INSERT INTO loan_applications (user_id, application_id, amount, purpose, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        applicationData.user_id,
        applicationData.application_id,
        applicationData.amount,
        applicationData.purpose,
        applicationData.status,
      ]
    );
    return (result as any).insertId;
  },

  async findById(id: number): Promise<LoanApplication | null> {
    const [rows] = await pool.execute<LoanApplication[]>(
      'SELECT * FROM loan_applications WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByApplicationId(applicationId: string): Promise<LoanApplication | null> {
    const [rows] = await pool.execute<LoanApplication[]>(
      'SELECT * FROM loan_applications WHERE application_id = ?',
      [applicationId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByUserId(userId: number): Promise<any[]> {
    try {
      // Ensure userId is a valid integer
      const userIdNum = Number.isInteger(userId) ? userId : parseInt(String(userId), 10);
      if (isNaN(userIdNum)) {
        throw new Error('Invalid user ID provided');
      }

      const [rows] = await pool.execute<any[]>(
        `SELECT 
          la.id,
          la.user_id,
          la.application_id,
          la.amount,
          la.purpose,
          la.status,
          la.rejection_reason,
          la.admin_notes,
          la.submitted_at,
          la.reviewed_at,
          la.reviewed_by,
          la.created_at,
          la.updated_at,
          u.name as user_name,
          u.email as user_email,
          u.student_id as user_student_id,
          u.program as user_program,
          u.semester as user_semester,
          u.phone as user_phone,
          u.cnic as user_cnic,
          u.address as user_address,
          u.cgpa as user_cgpa,
          reviewer.name as reviewed_by_name
        FROM loan_applications la
        LEFT JOIN users u ON la.user_id = u.id
        LEFT JOIN users reviewer ON la.reviewed_by = reviewer.id
        WHERE la.user_id = ? 
        ORDER BY la.created_at DESC`,
        [userIdNum]
      );
      return rows.map(row => ({
        id: row.id,
        user_id: row.user_id,
        application_id: row.application_id,
        amount: row.amount,
        purpose: row.purpose,
        status: row.status,
        rejection_reason: row.rejection_reason,
        admin_notes: row.admin_notes,
        submitted_at: row.submitted_at,
        reviewed_at: row.reviewed_at,
        reviewed_by: row.reviewed_by,
        created_at: row.created_at,
        updated_at: row.updated_at,
        user: {
          name: row.user_name,
          email: row.user_email,
          student_id: row.user_student_id,
          program: row.user_program,
          semester: row.user_semester,
          phone: row.user_phone,
          cnic: row.user_cnic,
          address: row.user_address,
          cgpa: row.user_cgpa,
        },
        reviewed_by_name: row.reviewed_by_name,
      }));
    } catch (error: any) {
      console.error('Error in findByUserId:', error);
      throw error;
    }
  },

  async findAll(limit: number = 100, offset: number = 0, status?: string): Promise<any[]> {
    // Ensure limit and offset are valid numbers
    const limitNum = Number.isInteger(limit) && limit > 0 ? limit : 100;
    const offsetNum = Number.isInteger(offset) && offset >= 0 ? offset : 0;

    let query = `
      SELECT 
        la.id,
        la.user_id,
        la.application_id,
        la.amount,
        la.purpose,
        la.status,
        la.rejection_reason,
        la.admin_notes,
        la.submitted_at,
        la.reviewed_at,
        la.reviewed_by,
        la.created_at,
        la.updated_at,
        u.name as user_name,
        u.email as user_email,
        u.student_id as user_student_id,
        u.program as user_program,
        u.semester as user_semester,
        u.phone as user_phone,
        u.cnic as user_cnic,
        u.address as user_address,
        u.cgpa as user_cgpa,
        reviewer.name as reviewed_by_name
      FROM loan_applications la
      LEFT JOIN users u ON la.user_id = u.id
      LEFT JOIN users reviewer ON la.reviewed_by = reviewer.id
    `;
    const params: any[] = [];

    if (status) {
      query += ' WHERE la.status = ?';
      params.push(status);
    }

    // Use LIMIT and OFFSET directly in query string (not as parameters)
    // MySQL prepared statements sometimes have issues with LIMIT/OFFSET as parameters
    query += ` ORDER BY la.created_at DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    try {
      const [rows] = await pool.execute<any[]>(query, params);
      return rows.map(row => ({
        id: row.id,
        user_id: row.user_id,
        application_id: row.application_id,
        amount: row.amount,
        purpose: row.purpose,
        status: row.status,
        rejection_reason: row.rejection_reason,
        admin_notes: row.admin_notes,
        submitted_at: row.submitted_at,
        reviewed_at: row.reviewed_at,
        reviewed_by: row.reviewed_by,
        created_at: row.created_at,
        updated_at: row.updated_at,
        user: {
          name: row.user_name,
          email: row.user_email,
          student_id: row.user_student_id,
          program: row.user_program,
          semester: row.user_semester,
          phone: row.user_phone,
          cnic: row.user_cnic,
          address: row.user_address,
          cgpa: row.user_cgpa,
        },
        reviewed_by_name: row.reviewed_by_name,
      }));
    } catch (error: any) {
      console.error('Error in findAll:', error);
      throw error;
    }
  },

  async update(id: number, updateData: Partial<LoanApplication>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return false;

    if (updateData.status && updateData.status !== 'pending') {
      fields.push('reviewed_at = CURRENT_TIMESTAMP');
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE loan_applications SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return (result as any).affectedRows > 0;
  },

  async getStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    const [totalRows] = await pool.execute('SELECT COUNT(*) as count FROM loan_applications');
    const [pendingRows] = await pool.execute("SELECT COUNT(*) as count FROM loan_applications WHERE status = 'pending'");
    const [approvedRows] = await pool.execute("SELECT COUNT(*) as count FROM loan_applications WHERE status = 'approved'");
    const [rejectedRows] = await pool.execute("SELECT COUNT(*) as count FROM loan_applications WHERE status = 'rejected'");

    return {
      total: (totalRows as any[])[0].count,
      pending: (pendingRows as any[])[0].count,
      approved: (approvedRows as any[])[0].count,
      rejected: (rejectedRows as any[])[0].count,
    };
  },

  async addDocument(documentData: Omit<LoanDocument, 'id' | 'uploaded_at'>): Promise<number> {
    const [result] = await pool.execute(
      `INSERT INTO documents (loan_application_id, name, type, size, file_path)
       VALUES (?, ?, ?, ?, ?)`,
      [
        documentData.loan_application_id,
        documentData.name,
        documentData.type,
        documentData.size || null,
        documentData.file_path || null,
      ]
    );
    return (result as any).insertId;
  },

  async getDocuments(loanApplicationId: number): Promise<LoanDocument[]> {
    // Ensure loanApplicationId is a valid integer
    const appId = Number.isInteger(loanApplicationId) ? loanApplicationId : parseInt(String(loanApplicationId), 10);
    if (isNaN(appId)) {
      throw new Error('Invalid loan application ID provided');
    }
    const [rows] = await pool.execute<LoanDocument[]>(
      'SELECT * FROM documents WHERE loan_application_id = ? ORDER BY uploaded_at DESC',
      [appId]
    );
    return rows;
  },
};
