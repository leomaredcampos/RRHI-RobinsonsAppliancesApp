const pool = require("./utils/db");

(async () => {
  try {
    const result = await pool.query('SELECT * FROM "accesstbl" LIMIT 5');
    console.log(result.rows);
  } catch (err) {
    console.error("DB Connection Failed:", err);
  } finally {
    pool.end();
  }
})();
