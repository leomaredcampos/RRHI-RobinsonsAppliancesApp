// backend/routes/auth.routes.js
import express from "express";
import pool from "../utils/database.js";
import { generateOtp } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/email.js";
import { rateLimitMiddleware, recordFailedAttempt, clearAttempts } from "../middleware/rateLimit.middleware.js";
import { logLoginAttempt, logAccountLockout } from "../middleware/auditLog.middleware.js";

const router = express.Router();

// OTP SEND
router.post("/api/otp/send", rateLimitMiddleware, async (req, res) => {
  const { email } = req.body;
  const ip = req.ip;
  if (!email) return res.status(400).json({ message: "Invalid entry" });

  try {
    const userRes = await pool.query(
      `SELECT "EmailAddress", "userstatus", countx
       FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [email]
    );

    if (userRes.rows.length === 0) {
      const result = recordFailedAttempt(ip, email);
      if (result.delayRequired) {
        logLoginAttempt(email, ip, false, `Delay: ${result.delaySeconds}s`);
        return res.status(429).json({ message: "Invalid entry" });
      }
      return res.status(400).json({ message: "Invalid entry" });
    }

    const user = userRes.rows[0];

    if (user.userstatus.trim().toLowerCase() !== "active") {
      const result = recordFailedAttempt(ip, email);
      if (result.delayRequired) {
        logLoginAttempt(email, ip, false, "User not active");
        return res.status(429).json({ message: "Invalid entry" });
      }
      return res.status(400).json({ message: "Invalid entry" });
    }

    if (user.countx >= 3) {
      logAccountLockout(email, ip, "Device limit exceeded");
      return res.status(403).json({
        message: "Invalid entry",
      });
    }

    const otp = generateOtp();

    await pool.query(`INSERT INTO otptbl (emailx, otpx) VALUES ($1, $2)`, [
      email,
      otp,
    ]);

    sendOtpEmail(email, otp)
      .then(() => console.log(`📧 OTP sent to ${email}`))
      .catch((err) => console.error("❌ Failed to send OTP:", err.message));

    clearAttempts(ip, email);
    res.json({ message: "OTP sent to your email. Please check." });
  } catch (err) {
    console.error("OTP Send Error:", err);
    res.status(500).json({ message: "Failed to process request" });
  }
});

// OTP VERIFY
router.post("/api/otp/verify", rateLimitMiddleware, async (req, res) => {
  const { email, otp } = req.body;
  const ip = req.ip;
  if (!email || !otp)
    return res.status(400).json({ message: "Invalid entry" });

  try {
    const result = await pool.query(
      `SELECT "EmailAddress","status","userstatus","PassKey","usertype", countx
       FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress"))=LOWER(TRIM($1))`,
      [email]
    );

    if (result.rows.length === 0) {
      const rateLimit = recordFailedAttempt(ip, email);
      if (rateLimit.delayRequired) {
        logLoginAttempt(email, ip, false, `Delay: ${rateLimit.delaySeconds}s`);
        return res.status(429).json({ message: "Invalid entry" });
      }
      logLoginAttempt(email, ip, false, "User not found");
      return res.status(400).json({ message: "Invalid entry" });
    }

    const user = result.rows[0];

    if (
      user.userstatus.trim().toLowerCase() !== "active" ||
      user.status.trim().toLowerCase() !== "open"
    ) {
      const rateLimit = recordFailedAttempt(ip, email);
      if (rateLimit.delayRequired) {
        logLoginAttempt(email, ip, false, "User not active");
        return res.status(429).json({ message: "Invalid entry" });
      }
      logLoginAttempt(email, ip, false, "User not active");
      return res.status(400).json({ message: "Invalid entry" });
    }

    if (user.countx >= 3) {
      logAccountLockout(email, ip, "Device limit exceeded");
      return res.status(403).json({
        message: "Invalid entry",
      });
    }

    const otpRes = await pool.query(
      `SELECT otpx FROM otptbl 
       WHERE LOWER(TRIM(emailx)) = LOWER(TRIM($1)) 
       ORDER BY id DESC LIMIT 1`,
      [email]
    );

    if (otpRes.rows.length === 0 || otpRes.rows[0].otpx !== otp) {
      const rateLimit = recordFailedAttempt(ip, email);
      if (rateLimit.delayRequired) {
        logLoginAttempt(email, ip, false, `Delay: ${rateLimit.delaySeconds}s`);
        return res.status(429).json({ message: "Invalid entry" });
      }
      logLoginAttempt(email, ip, false, "Invalid OTP");
      return res.status(400).json({ message: "Invalid entry" });
    }

    const currentCx = parseInt(user.countx, 10) || 0;
    const newCount = currentCx + 1;

    await pool.query(
      `UPDATE accesstbl 
       SET countx=$1
       WHERE LOWER(TRIM("EmailAddress"))=LOWER(TRIM($2))`,
      [newCount, email]
    );

    clearAttempts(ip, email);
    logLoginAttempt(email, ip, true);
    res.json({
      message: "OTP verified!",
      usertype: user.usertype,
      deviceCount: newCount,
    });
  } catch (err) {
    console.error("OTP Verify Error:", err);
    res.status(500).json({ message: "Failed to process request" });
  }
});

// LOGOUT
router.post("/api/logout", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });

  try {
    const result = await pool.query(
      `SELECT countx FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [email]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const currentCount = parseInt(result.rows[0].countx, 10) || 0;
    const newCount = currentCount > 0 ? currentCount - 1 : 0;

    if (newCount === 0) {
      await pool.query(
        `UPDATE accesstbl SET countx=$1, "status"=$2
         WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($3))`,
        [newCount, "open", email]
      );
    } else {
      await pool.query(
        `UPDATE accesstbl SET countx=$1
         WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($2))`,
        [newCount, email]
      );
    }

    res.json({
      message: "Logout successful. Device count updated.",
      oldCount: currentCount,
      newCount: newCount,
    });
  } catch (err) {
    console.error("Logout Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CHECK SESSION
router.get("/api/check-session", async (req, res) => {
  try {
    const email = req.query.email;

    if (!email)
      return res.status(400).json({ message: "Email required" });

    const result = await pool.query(
      `SELECT "PassKey", "status", countx FROM accesstbl 
       WHERE LOWER(TRIM("EmailAddress")) = LOWER(TRIM($1))`,
      [email]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = result.rows[0];

    const hasPassKey = user.PassKey && user.PassKey.trim() !== "";
    const isStatusOpen = user.status && user.status.trim().toLowerCase() === "open";
    const isDeviceLoggedIn = parseInt(user.countx, 10) > 0;

    if (!hasPassKey || !isStatusOpen || !isDeviceLoggedIn) {
      return res.status(401).json({ message: "Session expired or invalid" });
    }

    res.json({ message: "OK" });
  } catch (err) {
    console.error("Check session error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
