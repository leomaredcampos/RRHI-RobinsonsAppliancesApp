// frontend/config/api.config.js - COMPLETE VERSION WITH CORRECT USER_INFO_GROUPTBL
const API_CONFIG = {
  // DEVELOPMENT CONFIG
  development: {
    BASE_URL: "http://192.168.100.6:3001",
  },
  
  // PRODUCTION CONFIG - PALITAN MO ITO PAG LIVE
  production: {
    BASE_URL: "https://your-live-server.com", // PALITAN: https://your-actual-server.com
  },
  
  // ALL ENDPOINTS - MAY PC VIEW ENDPOINTS
  ENDPOINTS: {
    // AUTH
    OTP_SEND: "/api/otp/send",
    OTP_VERIFY: "/api/otp/verify",
    LOGOUT: "/api/logout",
    CHECK_SESSION: "/api/check-session",
    
    // USER - TAMA NA ITO
    USER_INFO: "/api/userinfo",
    USER_INFO_GROUPTBL: "/api/userinfo-from-grouptbl", // <- ITO ANG TAMANG PATH
    GROUP_LIST: "/api/group-list",
    
    // TICKETS
    TICKETS: "/api/tickets",
    TICKET_TYPE: "/api/ticket-type/:dept",
    ISSUE: "/api/issue/:dept",
    CONCERN: "/api/concern/:dept",
    CONDITION: "/api/condition/:dept",
    SAVE_TICKET: "/api/save-ticket/:dept",
    SAVE_TICKET_TBL: "/api/save-ticket-tbl/:dept",
    
    // STORES/REGIONS
    REGIONS: "/api/regions",
    BUSINESS_UNITS: "/api/business-units",
    FILTERED_REGIONS: "/api/filtered-regions/:dept",
    FILTERED_BUS: "/api/filtered-bus/:dept",
    STORES: "/api/stores/:dept",
    
    // DC INBOUND
    DC_ALLOWANCE: "/api/dcallowance",
    GET_PORELEASED: "/api/get-poreleased",
    UPLOAD_PORELEASED: "/api/upload-poreleased",
    
    // ===== PC VIEW ENDPOINTS =====
    FILTER_OPTIONS: "/api/pc-view/filter-options",
    PC_DATA: "/api/pc-view/pc-data",
    C222_OPTIONS: "/api/pc-view/c222-options",
    C9_OPTIONS: "/api/pc-view/c9-options",
    TEST_CONNECTION: "/api/pc-view/test-connection",
    USER_ACCESS_SUMMARY: "/api/pc-view/user-access-summary",
    PRODUCT_TAG_PRINT: "/api/pc-view/print/product-tag-print",
    PC_VIEW_USER_INFO: "/api/pc-view/user-info"  // ← ITO ANG KULANG!
  },
  
  // GET CURRENT BASE URL (Auto-detect environment)
  getBaseUrl: function() {
    // If running on server-side (SSR), use direct backend URL
    if (typeof window === 'undefined') {
      return this.development.BASE_URL;
    }
    
    // Client-side: use relative URL so Next.js proxy handles it
    // This routes /api/* through next.config.js rewrites → backend
    return '';
  },
  
  // GET FULL URL FOR ENDPOINT (through proxy)
  getUrl: function(endpointKey, params = {}) {
    // Get endpoint path
    let endpoint = this.ENDPOINTS[endpointKey];
    if (!endpoint) {
      console.error(`Endpoint "${endpointKey}" not found`);
      return this.getBaseUrl();
    }
    
    // Replace path parameters (e.g., :dept → "IT")
    Object.keys(params).forEach(key => {
      if (endpoint.includes(`:${key}`)) {
        endpoint = endpoint.replace(`:${key}`, encodeURIComponent(params[key]));
      }
    });
    
    return this.getBaseUrl() + endpoint;
  },
  
  // GET DIRECT URL (skip proxy, direct to backend)
  getDirectUrl: function(endpointKey, params = {}) {
    // Get endpoint path
    let endpoint = this.ENDPOINTS[endpointKey];
    if (!endpoint) {
      console.error(`Endpoint "${endpointKey}" not found`);
      return this.getBaseUrl();
    }
    
    // Replace path parameters (e.g., :dept → "IT")
    Object.keys(params).forEach(key => {
      if (endpoint.includes(`:${key}`)) {
        endpoint = endpoint.replace(`:${key}`, encodeURIComponent(params[key]));
      }
    });
    
    // Return direct URL (bypass Next.js proxy)
    return this.getBaseUrl() + endpoint;
  },
  
  // BUILD URL WITH QUERY PARAMETERS (through proxy)
  buildQueryUrl: function(endpointKey, pathParams = {}, queryParams = {}) {
    // Get base URL with path params
    let url = this.getUrl(endpointKey, pathParams);
    
    // Add query parameters if any
    if (Object.keys(queryParams).length > 0) {
      const params = new URLSearchParams();
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] !== undefined && queryParams[key] !== null && queryParams[key] !== '') {
          params.append(key, queryParams[key]);
        }
      });
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
    
    return url;
  },
  
  // BUILD DIRECT URL WITH QUERY PARAMETERS (skip proxy)
  buildDirectUrl: function(endpointKey, pathParams = {}, queryParams = {}) {
    // Get base URL with path params
    let url = this.getDirectUrl(endpointKey, pathParams);
    
    // Add query parameters if any
    if (Object.keys(queryParams).length > 0) {
      const params = new URLSearchParams();
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] !== undefined && queryParams[key] !== null && queryParams[key] !== '') {
          params.append(key, queryParams[key]);
        }
      });
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
    
    return url;
  },
  
  // SIMPLE FETCH HELPER (through proxy)
  async fetchApi(endpointKey, options = {}, pathParams = {}, queryParams = {}) {
    const url = this.buildQueryUrl(endpointKey, pathParams, queryParams);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API Error [${endpointKey}]:`, error);
      throw error;
    }
  },
  
  // DIRECT FETCH HELPER (skip proxy)
  async fetchDirect(endpointKey, options = {}, pathParams = {}, queryParams = {}) {
    const url = this.buildDirectUrl(endpointKey, pathParams, queryParams);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`Direct API Error [${endpointKey}]:`, error);
      throw error;
    }
  }
};

export default API_CONFIG;