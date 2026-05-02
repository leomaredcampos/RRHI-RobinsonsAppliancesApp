import express from "express";
import pool from "../utils/database.js";

const router = express.Router();

router.get("/api/userinfo-from-grouptbl", async (req, res) => {
  try {
    const { email, modulex } = req.query;
    if (!email) return res.status(400).json({ message: "Email is required" });
    if (!modulex) return res.status(400).json({ message: "Modulex (department) is required" });

    const result = await pool.query(
      `SELECT *, LOWER(TRIM(accessx)) as access_lower
       FROM grouptbl 
       WHERE LOWER(TRIM(emailx)) = LOWER(TRIM($1))
         AND LOWER(TRIM(modulex)) = LOWER(TRIM($2))
         AND COALESCE(LOWER(TRIM(writemade)), '') <> 'deleted'
       LIMIT 1`,
      [email, modulex]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "User not found in grouptbl for this department" 
      });
    }

    const user = result.rows[0];
    const displayData = {
      StoreCode: user.storecode,
      StoreDescription: user.storename,
      EmailAddress: user.emailx,
      username: user.username,
      deptx: user.deptx,
      bu: user.bu,
      regionx: user.regionx,
      accessx: user.accessx
    };

    res.json({ success: true, display: displayData });
  } catch (err) {
    console.error("Failed to fetch user info from grouptbl:", err);
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

router.get("/api/userinfo", async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const result = await pool.query(
      `SELECT * FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [email]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = result.rows[0];
    const displayData = {
      StoreCode: user.StoreCode,
      StoreDescription: user.StoreDescription,
      EmailAddress: user.EmailAddress,
      username: user.username,
      deptx: user.deptx,
      bu: user.bu,
      regionx: user.regionx,
    };

    res.json({ display: displayData, usertype: user.usertype });
  } catch (err) {
    console.error("Failed to fetch user info:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/api/group-list", async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ success: false, message: "Email required" });

    console.log("Fetching modules for:", email);

    const userResult = await pool.query(
      `SELECT "EmailAddress" FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.json({ success: true, options: [] });
    }

    const userEmail = userResult.rows[0].EmailAddress;
    const appsResult = await pool.query(`SELECT DISTINCT appname, buttonname FROM apptbl ORDER BY appname`);
    const accessibleModules = [];
    const seenApps = new Set();

    for (const app of appsResult.rows) {
      try {
        const queryText = `
          SELECT ${app.appname} as access_value
          FROM grouptbl 
          WHERE LOWER(TRIM(emailx)) = LOWER(TRIM($1))
            AND COALESCE(LOWER(TRIM(writemade)), '') <> 'deleted'
          LIMIT 1
        `;
        
        const result = await pool.query(queryText, [userEmail]);
        
        if (result.rows.length > 0) {
          const accessValue = result.rows[0].access_value;
          const hasAccess = accessValue && String(accessValue).toUpperCase().trim() === "YES";
          
          if (hasAccess && !seenApps.has(app.buttonname)) {
            seenApps.add(app.buttonname);
            accessibleModules.push({
              appdescription: app.buttonname,
              appdisplay: app.buttonname,
              appname: app.appname,
              buttonname: app.buttonname
            });
          }
        }
      } catch (err) {
        console.log(`Error checking ${app.buttonname}: ${err.message}`);
      }
    }

    console.log("Accessible modules:", accessibleModules.map(m => m.buttonname));
    res.json({ success: true, options: accessibleModules });

  } catch (err) {
    console.error("Error in /api/group-list:", err);
    res.status(500).json({ success: false, message: "Server error: " + err.message });
  }
});

export default router;