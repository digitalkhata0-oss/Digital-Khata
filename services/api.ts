export const API_BASE_URL = '/php-backend'; // Update this to your actual cPanel URL when deployed

export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('authToken');
    
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok || data.status === 'error') {
        throw new Error(data.message || 'API request failed');
    }

    return data;
};
