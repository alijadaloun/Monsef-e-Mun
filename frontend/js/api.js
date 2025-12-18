/**
 * API Client for Monsef e-Municipality Backend
 * Handles all API communication, authentication, and error handling
 */

const API_BASE_URL = 'http://localhost:3000/api';

// ===== TOKEN MANAGEMENT =====
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'current_user';

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getUser() {
  const userStr = localStorage.getItem(USER_KEY);
  return userStr ? JSON.parse(userStr) : null;
}

function setUser(user) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function isAuthenticated() {
  return !!getToken();
}

// ===== CORE API CALL FUNCTION =====
async function apiCall(endpoint, method = 'GET', body = null, requireAuth = true) {
  const url = `${API_BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (requireAuth) {
    const token = getToken();
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
  }

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json();

    if (response.status === 401) {
      clearAuth();
      if (window.location.pathname !== '/login.html' && !window.location.pathname.includes('login.html')) {
        window.location.href = 'login.html';
      }
      throw new Error('Authentication required. Please login again.');
    }

    if (!response.ok) {
      const errorMessage = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Network error: ${error.message || 'Failed to connect to server'}`);
  }
}

// ===== AUTHENTICATION API =====
const auth = {
  async login(email, password) {
    const response = await apiCall('/auth/login', 'POST', { email: email.trim(), password }, false);
    
    if (response.success && response.data) {
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data;
    }
    
    throw new Error(response.message || 'Login failed');
  },

  async register(userData) {
    const response = await apiCall('/auth/register', 'POST', userData, false);
    if (response.success && response.data) {
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data;
    }
    throw new Error(response.message || 'Registration failed');
  },

  async verifyToken() {
    const response = await apiCall('/auth/verify', 'GET');
    if (response.success && response.data) {
      setUser(response.data.user);
      return response.data.user;
    }
    throw new Error(response.message || 'Token verification failed');
  },

  logout() {
    clearAuth();
  }
};

// ===== USERS API =====
const users = {
  async getAll(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/users?${queryParams}` : '/users';
    const response = await apiCall(endpoint, 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  },

  async getById(userId) {
    const response = await apiCall(`/users/${userId}`, 'GET');
    return response.success ? response.data : null;
  }
};

// ===== SERVICE REQUESTS API =====
const serviceRequests = {
  async getAll(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/service-requests?${queryParams}` : '/service-requests';
    const response = await apiCall(endpoint, 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  },

  async getById(requestId) {
    const response = await apiCall(`/service-requests/${requestId}`, 'GET');
    return response.success ? response.data : null;
  },

  async create(requestData) {
    const response = await apiCall('/service-requests', 'POST', requestData);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create service request');
  }
};

// ===== DOCUMENTS API =====
const documents = {
  async getAll(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/documents?${queryParams}` : '/documents';
    const response = await apiCall(endpoint, 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  },

  async getByUserId(userId) {
    const response = await apiCall(`/documents/user/${userId}`, 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  },

  async create(documentData) {
    const response = await apiCall('/documents', 'POST', documentData);
    if (response.success) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create document');
  }
};

// ===== SERVICE TYPES API =====
const serviceTypes = {
  async getAll() {
    const response = await apiCall('/service-types', 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  }
};

// ===== DOCUMENT TYPES API =====
const documentTypes = {
  async getAll() {
    const response = await apiCall('/doctypes', 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  }
};

// ===== NOTIFICATIONS API =====
const notifications = {
  async getForUser(userId) {
    const response = await apiCall(`/notifications/user/${userId}`, 'GET');
    return response.success ? (response.data?.items || response.data || []) : [];
  }
};

// ===== EXPORT API OBJECT =====
const api = {
  getToken,
  setToken,
  getUser,
  setUser,
  clearAuth,
  isAuthenticated,
  apiCall,
  auth,
  users,
  serviceRequests,
  documents,
  serviceTypes,
  documentTypes,
  notifications
};

// Make api available globally
window.api = api;

