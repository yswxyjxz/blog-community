// API基础URL
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api' 
    : '/api';

// 通用API请求函数
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    });
    
    if (response.status === 401) {
        // token过期，清除本地存储
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.reload();
        return null;
    }
    
    return response.json();
}

// 导出API函数
export const authAPI = {
    login: (email, password) => 
        apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        }),
    
    register: (username, email, password) => 
        apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        }),
    
    getMe: () => apiRequest('/auth/me')
};

export const articleAPI = {
    getArticles: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/articles${queryString ? '?' + queryString : ''}`);
    },
    
    getArticle: (id) => apiRequest(`/articles/${id}`),
    
    createArticle: (articleData) => 
        apiRequest('/articles', {
            method: 'POST',
            body: JSON.stringify(articleData)
        }),
    
    updateArticle: (id, articleData) => 
        apiRequest(`/articles/${id}`, {
            method: 'PUT',
            body: JSON.stringify(articleData)
        }),
    
    deleteArticle: (id) => 
        apiRequest(`/articles/${id}`, {
            method: 'DELETE'
        }),
    
    addComment: (id, content) => 
        apiRequest(`/articles/${id}/comments`, {
            method: 'POST',
            body: JSON.stringify({ content })
        })
};

export const userAPI = {
    getUser: (id) => apiRequest(`/users/${id}`),
    getUserArticles: (id) => apiRequest(`/users/${id}/articles`)
};