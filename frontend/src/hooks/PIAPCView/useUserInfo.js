// src/hooks/PIAPCView/useUserInfo.js
// Custom hook for fetching and managing user information

import { useState, useCallback } from "react";
import API_CONFIG from '../../../config/api.config.js';

const MODULE_NAME = "merchapp";

const useUserInfo = () => {
  // ===== USER INFO STATES =====
  const [deptType, setDeptType] = useState("");
  const [userStoreCode, setUserStoreCode] = useState("");
  const [bu, setBu] = useState("");
  const [regionx, setRegionx] = useState("");
  const [username, setUsername] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  
  // ===== DEPARTMENT TYPE DERIVED STATES =====
  const [deptLower, setDeptLower] = useState("");
  const [isStore, setIsStore] = useState(false);
  const [isMerch, setIsMerch] = useState(false);

  // Helper: Get user email from localStorage
  const getUserEmail = useCallback(() => {
    try {
      const possibleKeys = ['userInfo', 'currentUser', 'user'];
      for (const key of possibleKeys) {
        const saved = localStorage.getItem(key);
        if (saved) {
          const user = JSON.parse(saved);
          return user.email || user.EmailAddress || user.mail || user.username || '';
        }
      }
    } catch (e) {
      console.log('Error parsing user info from localStorage', e);
    }
    return '';
  }, []);

  // Fetch user info from backend
  const fetchUserInfo = useCallback(async () => {
    try {
      const email = getUserEmail();
      if (!email) {
        console.log('No email found for fetching user info');
        return;
      }

      console.log(`📡 Fetching user info with email: ${email}`);
      
      const url = API_CONFIG.buildDirectUrl(
        'USER_INFO',
        {},
        {
          email: email,
          module: MODULE_NAME
        }
      );
      
      console.log('🔗 Full URL:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn(`❌ User info HTTP ${response.status} ${response.statusText}`);
        return;
      }
      
      const result = await response.json();
      
      if (result.display) {
        const user = result.display;
        
        console.log('✅ User info received:', user);
        
        setDeptType(user.deptx || "");
        localStorage.setItem('pcview_deptType', user.deptx || "");
        setUserStoreCode(user.StoreCode || "");
        setBu(user.bu || "");
        setRegionx(user.regionx || "");
        setUsername(user.username || "");
        setStoreDescription(user.StoreDescription || "");
        setEmailAddress(user.EmailAddress || "");
        
        const deptLowerValue = (user.deptx || "").toLowerCase().trim();
        setDeptLower(deptLowerValue);
        
        const isStoreValue = deptLowerValue === "store" || 
                             deptLowerValue === "stores" || 
                             deptLowerValue.includes("store");
        const isMerchValue = deptLowerValue === "merch" || 
                             deptLowerValue === "merchandising" || 
                             deptLowerValue.includes("merch");
        
        setIsStore(isStoreValue);
        setIsMerch(isMerchValue);
        
        console.log("✅ User info loaded:", {
          deptx: user.deptx,
          storeCode: user.StoreCode,
          bu: user.bu,
          regionx: user.regionx,
          isStore: isStoreValue,
          isMerch: isMerchValue
        });
      } else {
        console.log('⚠️ No user info found');
      }
    } catch (error) {
      console.error("❌ Error fetching user info:", error);
    }
  }, [getUserEmail]);

  return {
    // States
    deptType,
    userStoreCode,
    bu,
    regionx,
    username,
    storeDescription,
    emailAddress,
    deptLower,
    isStore,
    isMerch,
    // Functions
    fetchUserInfo,
    getUserEmail
  };
};

export default useUserInfo;