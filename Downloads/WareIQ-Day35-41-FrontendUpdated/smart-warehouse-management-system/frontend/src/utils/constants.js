const defaultApiUrl = () => {
  if (typeof window === 'undefined') return 'https://192.168.206.78:8000';
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:8000/api`;
};

export const API_URL = import.meta.env.VITE_API_URL || defaultApiUrl();
export const APP_NAME = 'WareIQ';
export const ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  STAFF: 'Staff'
};
