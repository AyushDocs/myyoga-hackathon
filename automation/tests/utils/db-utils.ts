import { execSync } from 'child_process';
import path from 'path';

const DB_PATH = path.resolve(__dirname, '../../../../backend/data/myyoga.db');

export class DBUtils {
  static query(sql: string): any {
    try {
      const result = execSync(`sqlite3 ${DB_PATH} -json "${sql}"`).toString();
      return result ? JSON.parse(result) : [];
    } catch (error) {
      console.error('Database query failed:', error);
      return null;
    }
  }

  static async getBookingCount(userId: string): Promise<number> {
    const result = this.query(`SELECT COUNT(*) as count FROM bookings WHERE user_id = '${userId}'`);
    return result?.[0]?.count || 0;
  }

  static async getLatestBooking(userId: string): Promise<any> {
    const result = this.query(`SELECT * FROM bookings WHERE user_id = '${userId}' ORDER BY created_at DESC LIMIT 1`);
    return result?.[0] || null;
  }
}
