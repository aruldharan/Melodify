const API_URL = import.meta.env.VITE_API_URL || '';

export const apiFetch = (path: string, options: RequestInit = {}) => {
  // If path starts with /api or /uploads and we have a VITE_API_URL, prepend it
  const url = (path.startsWith('/api') || path.startsWith('/uploads')) && API_URL 
    ? `${API_URL}${path}` 
    : path;
  
  return fetch(url, options);
};
