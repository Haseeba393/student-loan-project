import pool from '../config/database';

export interface Query {
  id: number;
  query_id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'closed';
  replied_at?: Date;
  replied_by?: number;
  reply_message?: string;
  created_at: Date;
  updated_at: Date;
}

export const QueryModel = {
  async create(queryData: Omit<Query, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    const [result] = await pool.execute(
      `INSERT INTO queries (query_id, name, email, subject, message, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        queryData.query_id,
        queryData.name,
        queryData.email,
        queryData.subject,
        queryData.message,
        queryData.status,
      ]
    );
    return (result as any).insertId;
  },

  async findById(id: number): Promise<Query | null> {
    const [rows] = await pool.execute<Query[]>(
      'SELECT * FROM queries WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findByQueryId(queryId: string): Promise<Query | null> {
    const [rows] = await pool.execute<Query[]>(
      'SELECT * FROM queries WHERE query_id = ?',
      [queryId]
    );
    return rows.length > 0 ? rows[0] : null;
  },

  async findAll(limit: number = 100, offset: number = 0, status?: string): Promise<Query[]> {
    let query = 'SELECT * FROM queries';
    const params: any[] = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.execute<Query[]>(query, params);
    return rows;
  },

  async update(id: number, updateData: Partial<Query>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return false;

    if (updateData.status === 'replied' && !updateData.replied_at) {
      fields.push('replied_at = CURRENT_TIMESTAMP');
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE queries SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return (result as any).affectedRows > 0;
  },

  async getStats(): Promise<{
    total: number;
    new: number;
    read: number;
    replied: number;
  }> {
    const [totalRows] = await pool.execute('SELECT COUNT(*) as count FROM queries');
    const [newRows] = await pool.execute("SELECT COUNT(*) as count FROM queries WHERE status = 'new'");
    const [readRows] = await pool.execute("SELECT COUNT(*) as count FROM queries WHERE status = 'read'");
    const [repliedRows] = await pool.execute("SELECT COUNT(*) as count FROM queries WHERE status = 'replied'");

    return {
      total: (totalRows as any[])[0].count,
      new: (newRows as any[])[0].count,
      read: (readRows as any[])[0].count,
      replied: (repliedRows as any[])[0].count,
    };
  },
};
