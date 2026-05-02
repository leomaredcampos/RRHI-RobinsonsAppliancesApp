// frontend/src/hooks/business/useMainLayoutLogic.js
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import apiService from "../../../services/api.service.js";
import API_CONFIG from "../../../config/api.config.js";

export default function useMainLayoutLogic() {
  const router = useRouter();

  // --- STATE ---
  const [selectedPage, setSelectedPage] = useState("bodyform");
  const [selectedAccess, setSelectedAccess] = useState("");
  const [userInfo, setUserInfo] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [userAccess, setUserAccess] = useState("");
  const [backendConnected, setBackendConnected] = useState(true);
  const [lastPassKeyCheck, setLastPassKeyCheck] = useState(Date.now());
  const [sessionTimer, setSessionTimer] = useState(null);
  const hasAlertedRef = useRef(false);
  const [isNavigating, setIsNavigating] = useState(false);

  // --- HELPERS ---
  const getBaseUrl = () => API_CONFIG.getBaseUrl();

  const safeFetch = async (url, options = {}) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      console.warn(`Fetch failed for ${url}:`, err.message);
      return null;
    }
  };

  const testBackendConnection = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      // Use a simple endpoint that always exists
      const url = `${getBaseUrl()}/api/userinfo?email=test@test.com`;
      
      const response = await fetch(url, { 
        method: "GET", 
        headers: { "Content-Type": "application/json" }, 
        signal: controller.signal 
      });
      
      clearTimeout(timeoutId);
      
      // Even if we get a 400/404, it means backend is responding
      if (response.status === 400 || response.status === 404) {
        console.log(`Backend responded with ${response.status}, but it's reachable`);
        return true;
      }
      
      return response !== null && response.ok;
      
    } catch (err) {
      console.warn("Backend connection test failed:", err.message);
      return false;
    }
  };

  // --- USER INFO ---
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (isNavigating) return;
      try {
        const storedEmail = localStorage.getItem("email");
        if (!storedEmail) {
          setIsNavigating(true);
          router.replace("/login");
          return;
        }

        // Try to get user info
        try {
          const data = await apiService.getUserInfo(storedEmail);
          const fullUserInfo = { ...data.display, usertype: data.usertype };
          setUserInfo(fullUserInfo);
          localStorage.setItem("userInfo", JSON.stringify(fullUserInfo));
          localStorage.setItem("usertype", data.usertype);
          hasAlertedRef.current = false;
        } catch (userInfoErr) {
          console.error("Failed to fetch user info:", userInfoErr);
          // Use stored user info if available
          const storedUserInfo = localStorage.getItem("userInfo");
          if (storedUserInfo) {
            try {
              const parsedInfo = JSON.parse(storedUserInfo);
              setUserInfo(parsedInfo);
              console.log("Using stored user info due to API error");
            } catch (parseErr) {
              console.error("Error parsing stored user info:", parseErr);
            }
          }
        }
        
      } catch (err) {
        console.error("Failed to fetch user info:", err);
        if (!isNavigating) {
          setIsNavigating(true);
          router.replace("/login");
        }
      }
    };

    fetchUserInfo();

    return () => {
      if (sessionTimer) clearInterval(sessionTimer);
    };
  }, []);

  // --- ACCESS RIGHTS ---
  useEffect(() => {
    const fetchAccessRights = async () => {
      if (!userInfo?.EmailAddress || !selectedDepartment) {
        setUserAccess("");
        return;
      }
      try {
        const data = await apiService.getUserInfoFromGrouptbl(userInfo.EmailAddress, selectedDepartment);
        setUserAccess(data.success ? data.display?.accessx || "" : "");
      } catch (err) {
        console.error("Failed to fetch access rights:", err);
        setUserAccess("");
      }
    };

    if (["it", "it-new", "it-report", "ticketlist", "it-ticket-details"].includes(selectedPage)) {
      fetchAccessRights();
    } else if (selectedPage === "merch") {
      setUserAccess("Merch User");
    } else {
      setUserAccess("");
    }
  }, [userInfo, selectedDepartment, selectedPage]);

  // --- SESSION & PASSKEY ---
  const startSessionChecking = (email) => {
    // DISABLED: No automatic session checking to prevent auto-refresh
    return;
  };

  const checkSessionAndPassKey = async (email) => {
    if (!email || isNavigating || hasAlertedRef.current) return;

    try {
      // ✅ SKIP CHECK_SESSION endpoint since it doesn't exist
      // Just check passkey status
      try {
        const passKeyUrl = `${getBaseUrl()}/api/check-passkey-status?email=${encodeURIComponent(email)}&lastCheck=${lastPassKeyCheck}`;
        const passKeyRes = await safeFetch(passKeyUrl);
        if (passKeyRes && passKeyRes.ok) {
          const passKeyData = await passKeyRes.json();
          if (passKeyData.passKeyChanged) { 
            handleAutoLogout("Your PassKey has been changed."); 
            return; 
          }
          if (passKeyData.currentPassKey) setLastPassKeyCheck(Date.now());
        }
      } catch (passKeyErr) { 
        console.warn("PassKey check error (non-critical):", passKeyErr.message); 
      }

    } catch (err) { 
      console.error("Session/PassKey check error:", err); 
    }
  };

  const handleAutoLogout = (message = "Session expired") => {
    if (isNavigating || hasAlertedRef.current) return;
    hasAlertedRef.current = true;
    setIsNavigating(true);
    if (sessionTimer) { clearInterval(sessionTimer); setSessionTimer(null); }
    localStorage.removeItem("userInfo");
    localStorage.removeItem("usertype");
    localStorage.removeItem("email");
    alert(message);
    router.replace("/login");
  };

  const navigateTo = useCallback((page, access = "", department = "") => {
    setSelectedPage(page);
    if (access) setSelectedAccess(access);
    if (department) setSelectedDepartment(department);
  }, []);

  const handleITNavigation = useCallback((pageType, ticketId = null) => {
    if (pageType === "ticketing") {
      setSelectedPage("ticketing");
      setSelectedAccess("Ticket List");
    } else if (pageType === "ticket-details" && ticketId) {
      setSelectedPage("it-ticket-details");
      setSelectedAccess("Ticket Details");
      localStorage.setItem("selectedTicketId", ticketId);
    } else if (pageType === "new") {
      setSelectedPage("it-new");
      setSelectedAccess("New Concern");
    } else if (pageType === "report") {
      setSelectedPage("it-report");
      setSelectedAccess("Report");
    } else if (pageType === "dashboard") {
      setSelectedPage("it");
      setSelectedAccess("Dashboard");
    } else if (pageType === "ticketlist") {
      setSelectedPage("ticketlist");
      setSelectedAccess("Ticket List");
    }
  }, []);

  const handleManualLogout = useCallback(async () => {
    const currentNavigating = isNavigating;
    const currentSessionTimer = sessionTimer;
    const email = userInfo?.EmailAddress;
    const isBackendUp = backendConnected;
    
    if (currentNavigating) return;
    setIsNavigating(true);
    if (currentSessionTimer) { clearInterval(currentSessionTimer); setSessionTimer(null); }
    try { 
      if (isBackendUp && email) {
        try {
          await apiService.logout(email);
        } catch (logoutErr) {
          console.warn("Logout API error (non-critical):", logoutErr);
        }
      }
    } catch (err) { 
      console.error("Logout process error:", err); 
    } finally {
      localStorage.removeItem("userInfo");
      localStorage.removeItem("usertype");
      localStorage.removeItem("email");
      router.replace("/login");
    }
  }, []);

  return {
    selectedPage,
    selectedAccess,
    userInfo,
    selectedDepartment,
    userAccess,
    backendConnected,
    navigateTo,
    handleITNavigation,
    handleManualLogout
  };
}