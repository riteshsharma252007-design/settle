import { apiRequest } from './client.js';

// One small function per endpoint. Screens call these, never fetch().
export const fetchMe = () => apiRequest('/auth/me');

export const registerAccount = (body) => apiRequest('/auth/register', { method: 'POST', body });

export const loginAccount = (body) => apiRequest('/auth/login', { method: 'POST', body });

export const logoutAccount = () => apiRequest('/auth/logout', { method: 'POST' });