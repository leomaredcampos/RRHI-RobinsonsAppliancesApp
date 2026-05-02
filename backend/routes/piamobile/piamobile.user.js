// ========== backend/routes/piamobile/piamobile.user.js ==========
// USER INFO ENDPOINTS FOR PIA MOBILE
// Contains: GET /get-user-info

import express from "express";
import { getUserInfo } from "./piamobile.helpers.js";

const router = express.Router();

// ========== GET USER INFO ENDPOINT ==========
router.get("/get-user-info", async (req, res) => {
    try {
        const { email } = req.query;
        
        if (!email) {
            return res.json({ 
                success: false, 
                message: "Email required" 
            });
        }
        
        const userInfo = await getUserInfo(email);
        
        if (!userInfo) {
            return res.json({ 
                success: false, 
                message: "User not found" 
            });
        }
        
        const rawDeptx = userInfo.deptx || "";
        const deptType = rawDeptx.trim().toLowerCase() === 'store' ? 'Store' : rawDeptx;
        
        res.json({
            success: true,
            deptType: deptType,
            storeCode: userInfo.StoreCode || "",
            email: userInfo.EmailAddress
        });
        
    } catch (error) {
        console.error("Error in get-user-info:", error);
        res.status(500).json({ 
            success: false, 
            message: "Server error" 
        });
    }
});

export default router;