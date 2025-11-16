import { getPool as db } from "../config/db.js";
 
class MyModel {

 static async insertDemoVisit(data) {
    try {
      const pool = await db();
      const request = pool.request();

      // 🔥 Auto mapping object -> SQL parameters
      const fields = Object.keys(data);      // ["pic_sales", "customer_outlet", ...]
      const params = fields.map(f => `@${f}`); // ["@pic_sales", "@customer_outlet", ...]

      // Set all request.input dynamically
      for (const key of fields) {
        request.input(key, data[key]);
      }

      // Build SQL insert
      const sql = `
        INSERT INTO demo_visit (${fields.join(", ")})
        OUTPUT inserted.id, inserted.code
        VALUES (${params.join(", ")})
      `;

      const result = await request.query(sql);

      return result.recordset[0] ?? null;

    } catch (error) {
      console.error("Insert Error Demo Visit:", error);
      return null;
    }
  }

  static async deleteDemoVisit(id, code) {
    try {
      const pool = await db();
      const request = pool.request();
      const sql = `DELETE FROM demo_visit WHERE id = @id AND code = @code`;
      const result = await request.query(sql, { id, code });
      return result.rowsAffected > 0;
    } catch (error) {
      console.error("Delete Error Demo Visit:", error);
      return false;
    }
  }

  static async insertDemoVisitCategory(data) {
    const batchSize = 100;  
    const totalBatch = Math.ceil(data.length / batchSize);

    const sqlValue = (val) => {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'number') return val;
    return `'${String(val).replace(/'/g, "''")}'`;
  }; 
  }

 
}

export default MyModel;
