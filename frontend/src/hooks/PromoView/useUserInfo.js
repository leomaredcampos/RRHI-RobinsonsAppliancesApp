// useUserInfo.js - Custom hook for user info fetching logic

import { useState, useEffect } from "react";
import { API_BASE } from "./constants";

export default function useUserInfo() {
  const [userDeptType, setUserDeptType] = useState("");
  const [userStoreCode, setUserStoreCode] = useState("");
  const [filterStoreCode, setFilterStoreCode] = useState("");
  const [showStoreDialog, setShowStoreDialog] = useState(false);

  const getUserEmail = () => {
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
  };

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const email = getUserEmail();
        if (!email) return;
        
        const response = await fetch(`${API_BASE}/api/piamobile/get-user-info?email=${email}`);
        const data = await response.json();
        
        if (data.success) {
          console.log("📦 User data from backend:", data);
          console.log("🏬 deptType:", data.deptType);
          console.log("🏬 storeCode:", data.storeCode);
          
          setUserDeptType(data.deptType);
          setUserStoreCode(data.storeCode);
          
          // ✅ TAMANG LOGIC:
          if (data.deptType === "Store") {
            console.log("✅ Store department detected. Setting store code to:", data.storeCode);
            setFilterStoreCode(data.storeCode || "");
            setShowStoreDialog(false);
          } else {
            console.log("⚠️ Non-Store department detected. Showing store dialog.");
            setFilterStoreCode("");
            setShowStoreDialog(true);
          }
        }
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };
    
    fetchUserInfo();
  }, []);

  const handleStoreCodeSubmit = (storeInputValue, setMessage) => {
    if (!storeInputValue || storeInputValue.trim() === "") {
      setMessage({ 
        show: true, 
        text: "Please enter a Store Code", 
        type: "info" 
      });
      return false;
    }
    
    const trimmedCode = storeInputValue.trim();
    console.log("✅ Store code submitted:", trimmedCode);
    setFilterStoreCode(trimmedCode);
    setShowStoreDialog(false);
    return true;
  };

  return {
    userDeptType,
    userStoreCode,
    filterStoreCode,
    setFilterStoreCode,
    showStoreDialog,
    setShowStoreDialog,
    getUserEmail,
    handleStoreCodeSubmit
  };
}