// frontend/services/api.service.js - COMPLETE UPDATED VERSION
import API_CONFIG from '../config/api.config.js';

class ApiService {
  constructor() {
    // Use the centralized config instead of hardcoded IP
    this.baseURL = API_CONFIG.getBaseUrl();
    console.log(`🚀 API Service initialized for: ${this.baseURL} (${this.getEnvironmentName()})`);
  }

  // Helper to show current environment
  getEnvironmentName() {
    const baseUrl = API_CONFIG.getBaseUrl();
    return baseUrl.includes('192.168.24.81') || baseUrl.includes('localhost') 
      ? 'Development' 
      : 'Production';
  }

  // Main fetch method
  async fetchData(url, options = {}) {
    try {
      console.log(`📡 Fetching from: ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      console.log(`📊 Response status: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ API Response received');
      return data;
    } catch (error) {
      console.error('❌ Fetch error:', error.message);
      throw error;
    }
  }

  // ========== USER ENDPOINTS ==========
  
  // Get user info
  async getUserInfo(email) {
    const url = API_CONFIG.buildQueryUrl('USER_INFO', {}, { email });
    return this.fetchData(url);
  }

  // Get user info from grouptbl
  async getUserInfoFromGrouptbl(email, modulex) {
    const url = API_CONFIG.buildQueryUrl('USER_INFO_GROUPTBL', {}, { 
      email, 
      modulex 
    });
    return this.fetchData(url);
  }

  async checkSession(email) {
    const url = API_CONFIG.buildQueryUrl('CHECK_SESSION', {}, { email });
    return this.fetchData(url);
  }

  async getGroupList(email) {
    const url = API_CONFIG.buildQueryUrl('GROUP_LIST', {}, { email });
    return this.fetchData(url);
  }

  // ========== TICKET ENDPOINTS ==========
  
  async getTickets(department, email, accessx = '') {
    const url = API_CONFIG.buildQueryUrl('TICKETS', {}, { 
      department, 
      email, 
      accessx 
    });
    return this.fetchData(url);
  }

  async getRegions() {
    const url = API_CONFIG.getUrl('REGIONS');
    return this.fetchData(url);
  }

  async getBusinessUnits() {
    const url = API_CONFIG.getUrl('BUSINESS_UNITS');
    return this.fetchData(url);
  }

  // For dynamic endpoints with path parameters
  async getTicketType(dept) {
    const url = API_CONFIG.getUrl('TICKET_TYPE', { dept });
    return this.fetchData(url);
  }

  async getIssue(dept) {
    const url = API_CONFIG.getUrl('ISSUE', { dept });
    return this.fetchData(url);
  }

  async getConcern(dept, issue) {
    const url = API_CONFIG.buildQueryUrl('CONCERN', { dept }, { issue });
    return this.fetchData(url);
  }

  async getCondition(dept, concern) {
    const url = API_CONFIG.buildQueryUrl('CONDITION', { dept }, { concern });
    return this.fetchData(url);
  }

  // ========== POST METHODS ==========
  
  async saveTicket(dept, ticketData, files = []) {
    const formData = new FormData();
    
    // Add ticket data
    Object.keys(ticketData).forEach(key => {
      formData.append(key, ticketData[key]);
    });
    
    // Add files if any
    files.forEach(file => {
      formData.append('attachment', file);
    });
    
    const url = API_CONFIG.getUrl('SAVE_TICKET', { dept });
    
    return this.fetchData(url, {
      method: 'POST',
      body: formData
    });
  }

  async saveTicketToTickettbl(dept, ticketData, files = []) {
    const formData = new FormData();
    
    // Add ticket data
    Object.keys(ticketData).forEach(key => {
      formData.append(key, ticketData[key]);
    });
    
    // Add files if any
    files.forEach(file => {
      formData.append('attachment', file);
    });
    
    const url = API_CONFIG.getUrl('SAVE_TICKET_TBL', { dept });
    
    return this.fetchData(url, {
      method: 'POST',
      body: formData
    });
  }

  // ========== STORE/REGION METHODS ==========
  
  async getStores(dept, filters = {}) {
    const url = API_CONFIG.buildQueryUrl('STORES', { dept }, filters);
    return this.fetchData(url);
  }

  async getFilteredRegions(dept, filters = {}) {
    const url = API_CONFIG.buildQueryUrl('FILTERED_REGIONS', { dept }, filters);
    return this.fetchData(url);
  }

  async getFilteredBus(dept, filters = {}) {
    const url = API_CONFIG.buildQueryUrl('FILTERED_BUS', { dept }, filters);
    return this.fetchData(url);
  }

  // ========== AUTH METHODS ==========
  
  async logout(email) {
    const url = API_CONFIG.getUrl('LOGOUT');
    return this.fetchData(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });
  }

  // ========== UTILITY METHODS ==========
  
  // Test backend connection
  async testConnection() {
    try {
      const url = `${this.baseURL}/api/check-session`;
      const response = await fetch(url, { 
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.ok;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  // Get current configuration info
  getConfigInfo() {
    return {
      baseURL: this.baseURL,
      environment: this.getEnvironmentName(),
      endpoints: Object.keys(API_CONFIG.ENDPOINTS)
    };
  }
}

// Create singleton instance
const apiService = new ApiService();
export default apiService;