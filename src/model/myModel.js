import { getPool as db } from "../config/db.js";
import sql from "mssql";
 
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
      console.log(`${result.recordset[0] ? "Insert insertDemoVisit Success "+data.code : "Insert insertDemoVisit Failed"}`);
      return result.recordset[0] ?? null;

    } catch (error) {
      console.error("Insert Error insertDemoVisit:", error);
      return null;
    }
  }

  static async deleteDemoVisit(id, code) {
    try {
      const pool = await db();

      const request = pool.request()
      .input("id", sql.Int, id)
      .input("code", sql.VarChar, code);

      const query = `DELETE FROM demo_visit WHERE id = @id AND code = @code`;

      const result = await request.query(query);

      return result.rowsAffected[0] > 0;
    } catch (error) {
      console.error("[DELETE] Error deleteDemoVisit: ", error);
      return false;
    }
  }
  static async deleteDemoVisitCategory(code) {
    try {
      const pool = await db(); 
      const request = pool.request()
      .input("code", sql.VarChar, code);

      const query = `DELETE FROM demo_visit_category WHERE code_demo_visit = @code`;

      const result = await request.query(query);

      return result.rowsAffected[0] > 0;
    } catch (error) {
      console.error("[DELETE] Error deleteDemoVisitCategory: ", error);
      return false;
    }
  }

  static async deleteDemoCompetitor(code) {
    try {
      const pool = await db();

      const request = pool.request() 
      .input("code", sql.VarChar, code);

      const query = `DELETE FROM demo_competitor_brand WHERE code_demo_visit = @code`;

      const result = await request.query(query);

      return result.rowsAffected[0] > 0;
    } catch (error) {
      console.error("[DELETE] Error deleteDemoCompetitor: ", error);
      return false;
    }
  }
 
  static async insertDemoVisitCategory(data) {
    const batchSize     = 100;  
    const totalBatch    = Math.ceil(data.length / batchSize);
    const total         = data.length;
    let totalInsert     = 0;
    
    try {
      const pool          = await db();
      const sqlValue      = (val) => {
        if (val === null || val === undefined) return 'NULL';
        if (typeof val === 'number') return val;
        return `'${String(val).replace(/'/g, "''")}'`;
      }; 

      for (let batchIndex = 0; batchIndex < totalBatch; batchIndex++) {
          const start = batchIndex * batchSize;
          const end = Math.min(start + batchSize, total);
          const batchData = data.slice(start, end);
          console.log(`[BATCH] Proses insertDemoVisitCategory batch #${batchIndex + 1} (${batchData.length} rows)`);

          let attempt = 0;
          let success = false;
          let keyDocnum = '';
          while (attempt < 3 && !success) {
            attempt++;
            try { 
              const values = []; 
              for (const row of batchData) {   
                values.push(`(
                  ${sqlValue(row.code_demo_visit)},
                  ${sqlValue(row.category_series)},
                  ${sqlValue(Number(row.Qty))}, 
                  ${sqlValue(row.variant)}
                )`);
              }

              const query = `
                INSERT INTO demo_visit_category (
                  code_demo_visit,category_series,qty,variant
                )
                VALUES ${values.join(',')}
              `;

              await pool.request().query(query);

              console.log(`[BATCH] insertDemoVisitCategory  #${batchIndex + 1} berhasil (${batchData.length} rows).`);
              totalInsert += batchData.length;
              success = true;

            } catch (err) {
              console.error(`[BATCH] insertDemoVisitCategory Gagal batch #${batchIndex + 1} attempt ${attempt}: ${err.message}`);
              if (attempt < 3) {
                console.log(`[BATCH] insertDemoVisitCategory Retry dalam 2 detik...`);
                await new Promise(r => setTimeout(r, 2000));
              }
            }
          }

        if (!success) {
          console.error(`[BATCH] insertDemoVisitCategory Gagal permanen batch #${batchIndex + 1} setelah 3 percobaan.`); 
          
        }
      } 
      return {
        status: totalInsert === total,
        message: totalInsert === total ? `Berhasil insert ${totalInsert} / ${total} data` : `Gagal insert ${totalInsert} / ${total} data`
      }
    } catch (error) {
      console.log(`[insertDemoVisitCategory] Error insertDemoVisitCategory: ${error}`);
      return {
        status: false,
        message: error.toString()
      }
    }
  }

  static async insertDemoCompetitor(data) {
    const batchSize     = 100;  
    const totalBatch    = Math.ceil(data.length / batchSize);
    const total         = data.length;
    let totalInsert     = 0;
    
    try {
      const pool          = await db();
      const sqlValue      = (val) => {
        if (val === null || val === undefined) return 'NULL';
        if (typeof val === 'number') return val;
        return `'${String(val).replace(/'/g, "''")}'`;
      }; 

      for (let batchIndex = 0; batchIndex < totalBatch; batchIndex++) {
          const start = batchIndex * batchSize;
          const end = Math.min(start + batchSize, total);
          const batchData = data.slice(start, end);
          console.log(`[BATCH] Proses insertDemoCompetitor batch #${batchIndex + 1} (${batchData.length} rows)`);

          let attempt = 0;
          let success = false;
          let keyDocnum = '';
          while (attempt < 3 && !success) {
            attempt++;
            try { 
              const values = []; 
              for (const row of batchData) {   
                values.push(`(
                  ${sqlValue(row.code_demo_visit)},
                  ${sqlValue(row.competitor_brand)}, 
                  ${sqlValue(row.competitor_value)}
                )`);
              }

              const query = `
                INSERT INTO demo_competitor_brand (
                  code_demo_visit,competitor_brand,competitor_value
                )
                VALUES ${values.join(',')}
              `;

              await pool.request().query(query);

              console.log(`[BATCH] insertDemoCompetitor #${batchIndex + 1} berhasil (${batchData.length} rows).`);
              totalInsert += batchData.length;
              success = true;

            } catch (err) {
              console.error(`[BATCH] insertDemoCompetitor Gagal batch #${batchIndex + 1} attempt ${attempt}: ${err.message}`);
              if (attempt < 3) {
                console.log(`[BATCH] Retry dalam 2 detik...`);
                await new Promise(r => setTimeout(r, 2000));
              }
            }
          }

        if (!success) {
          console.error(`[BATCH] insertDemoCompetitor Gagal permanen batch #${batchIndex + 1} setelah 3 percobaan.`); 
          
        }
      } 
      return {
        status: totalInsert === total,
        message: totalInsert === total ? `Berhasil insert ${totalInsert} / ${total} data` : `Gagal insert ${totalInsert} / ${total} data`
      }
    } catch (error) {
      console.log(`[insertDemoCompetitor] Error insertDemoCompetitor: ${error}`);
      return {
        status: false,
        message: error.toString()
      }
    }
  }

  static async getDemoVisit(dateChoose, code = null) {
    try {
      const pool = await db();

      const result = await pool.request()  
      .input("demo_date", sql.VarChar, dateChoose)
      .input("code", sql.VarChar, code)
      .query(`
          SELECT 
          code,pic_sales,customer_outlet, customer_channel, customer_pic, customer_position, demo_date, day, demo_time, type_menu, survey, description, selling_price, launching_date,
          timeline_date, menu_application, win_drop, status_demo, file_upload, reason_drop, created_at
          FROM demo_visit WHERE demo_date = @demo_date ${code ? 'AND code = @code' : ''}
      `);
      
      if(result.recordset.length > 0) {
        return result.recordset;
      }
      return [];
    } catch (error) {
      console.log(`[ERROR] getDemoVisit ${dateChoose}: ${error}`);
      return [];
    }

  }

  static async getDemoVisitCategory(code) {
    try {
      const pool = await db();

      const result = await pool.request()  
      .input("code", sql.VarChar, code)
      .query(`
          SELECT 
          id, code_demo_visit, category_series, qty, variant
          FROM demo_visit_category WHERE code_demo_visit = @code
      `);
      
      if(result.recordset.length > 0) {
        return result.recordset;
      }
      return [];
    } catch (error) {
      console.log(`[ERROR] getDemoVisitCategory ${code}: ${error}`);
      return [];
    }
  }
  
  static async getDemoVisitCompetitor(code) {
    try {
      const pool = await db();

      const result = await pool.request()  
      .input("code", sql.VarChar, code)
      .query(`
          SELECT 
          id, code_demo_visit, competitor_brand, competitor_value
          FROM demo_competitor_brand WHERE code_demo_visit = @code
      `);
      
      if(result.recordset.length > 0) {
        return result.recordset;
      }
      return [];
    } catch (error) {
      console.log(`[ERROR] getDemoVisitCategory ${code}: ${error}`);
      return [];
    }
  }

 
}

export default MyModel;
