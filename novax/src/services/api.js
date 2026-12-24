// API service for backend communication
const API_BASE_URL = 'http://localhost:8001/api';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Test connection to backend
    async testConnection() {
        try {
            const response = await this.get('/test');
            return response;
        } catch (error) {
            throw new Error('Backend connection failed');
        }
    }

    // Get health status
    async getHealthStatus() {
        try {
            const response = await this.get('/health');
            return response;
        } catch (error) {
            throw new Error('Health check failed');
        }
    }

    // Future authentication methods
    async signUp(userData) {
        return this.post('/auth/signup', userData);
    }

    async login(credentials) {
        return this.post('/auth/login', credentials);
    }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;