import { apiRequest } from './client.js';

// The cache slot for "my profile".
export const PROFILE_KEY = ['profile', 'me'];

export const fetchProfile = () => apiRequest('/profile/me');
export const fetchLocalities = () => apiRequest('/localities');
export const saveStep = (step, body) =>
  apiRequest(`/profile/me/step/${step}`, { method: 'PATCH', body });
export const uploadPhoto = (form) =>
  apiRequest('/profile/me/photo', { method: 'POST', body: form });