import pool from '../config/database';

export interface Transaction {
  id: number;
  transaction_id: string;
  loan_application_id: number;
  user_id: number;
  amount: number;
  transaction_type: 'disbursement' | 'refund' | 'payment';
  description?: string;
  status: 'pending' | 'completed' | 'failed';
  processed_at?: Date;
  processed_by?: number;
  created_at: Date;
  updated_at: Date;
}

export const TransactionModel = {
  async create(transactionData: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    const [result] = await pool.execute(
      `INSERT INTO transactions (transaction_id, loan_application_id, user_id, amount, transaction_type, description, status, processed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        transactionData.transaction_id,
        transactionData.loan_application_id,
        transactionData.user_id,
        transactionData.amount,
        transactionData.transaction_type,
        transactionData.description || null,
        transactionData.status,
        transactionData.processed_by || null,
      ]
    );
    return (result as any).insertId;
  },

  async findById(id: number): Promise<Transaction | null> {
    const [rows] = await pool.execute<Transaction[]>(
      'SELECT * FROM transactions WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByTransactionId(transactionId: string): Promise<Transaction | null> {
    const [rows] = await pool.execute<Transaction[]>(
      'SELECT * FROM transactions WHERE transaction_id = ?',
      [transactionId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByUserId(userId: number): Promise<Transaction[]> {
    const [rows] = await pool.execute<Transaction[]>(
      'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  async findByLoanApplicationId(loanApplicationId: number): Promise<Transaction | null> {
    const [rows] = await pool.execute<Transaction[]>(
      'SELECT * FROM transactions WHERE loan_application_id = ? ORDER BY created_at DESC LIMIT 1',
      [loanApplicationId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findAll(limit: number = 100, offset: number = 0): Promise<Transaction[]> {
    const [rows] = await pool.execute<Transaction[]>(
      'SELECT * FROM transactions ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  },

  async update(id: number, updateData: Partial<Transaction>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return false;

    if (updateData.status === 'completed' && !updateData.processed_at) {
      fields.push('processed_at = CURRENT_TIMESTAMP');
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE transactions SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return (result as any).affectedRows > 0;
  },

  async getStats(): Promise<{
    total: number;
    totalAmount: number;
    pending: number;
    completed: number;
  }> {
    const [totalRows] = await pool.execute('SELECT COUNT(*) as count FROM transactions');
    const [amountRows] = await pool.execute('SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE status = "completed"');
    const [pendingRows] = await pool.execute("SELECT COUNT(*) as count FROM transactions WHERE status = 'pending'");
    const [completedRows] = await pool.execute("SELECT COUNT(*) as count FROM transactions WHERE status = 'completed'");

    return {
      total: (totalRows as any[])[0].count,
      totalAmount: (amountRows as any[])[0].total || 0,
      pending: (pendingRows as any[])[0].count,
      completed: (completedRows as any[])[0].count,
    };
  },
};
