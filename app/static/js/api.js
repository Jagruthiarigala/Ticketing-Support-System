/**
 * REST API Client for Support & Ticketing System
 */

const API_BASE = '/api';

const api = {
    // Session token retrieval
    getToken() {
        return localStorage.getItem('auth_token');
    },

    // Session token storage
    setToken(token) {
        localStorage.setItem('auth_token', token);
    },

    // Remove session token
    clearToken() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('user_name');
    },

    getUser() {
        return {
            username: localStorage.getItem('user_name'),
            role: localStorage.getItem('user_role')
        };
    },

    setUser(username, role) {
        localStorage.setItem('user_name', username);
        localStorage.setItem('user_role', role);
    },

    // Core Request Handler
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        
        // Add headers
        options.headers = options.headers || {};
        const token = this.getToken();
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        // Auto JSON content type if it's not multipart form upload
        if (options.body && !(options.body instanceof FormData)) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, options);
            
            // Check for unauthorized access
            if (response.status === 401) {
                this.clearToken();
                // Trigger event to redirect to login
                window.dispatchEvent(new CustomEvent('auth-failed'));
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || 'Session expired. Please login again.');
            }

            const contentType = response.headers.get('content-type');
            if (contentType && (contentType.includes('application/octet-stream') || contentType.includes('application/pdf') || contentType.includes('text/csv') || contentType.includes('vnd.openxmlformats-officedocument'))) {
                // Return blob for report exports
                return response.blob();
            }

            let data;
            try {
                data = await response.json();
            } catch (jsonErr) {
                if (!response.ok) {
                    throw new Error(`Server returned error status ${response.status}. Please check your connection.`);
                }
                throw new Error('Received an invalid response format from the server.');
            }
            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong.');
            }
            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },

    // HTTP Helper Methods
    get(endpoint) {
        const separator = endpoint.includes('?') ? '&' : '?';
        const url = `${endpoint}${separator}_t=${Date.now()}`;
        return this.request(url, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    },

    put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    },

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },

    // Auth Modules
    async login(username, password) {
        const data = await this.post('/login', { username, password });
        if (data.token) {
            this.setToken(data.token);
            this.setUser(data.user.username, data.user.role);
        }
        return data;
    },

    async register(username, email, password) {
        return await this.post('/register', { username, email, password });
    },

    async logout() {
        try {
            await this.post('/logout');
        } catch (e) {
            console.warn("Logout request failed on server", e);
        } finally {
            this.clearToken();
        }
    }
};
