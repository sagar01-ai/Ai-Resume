// Use Vite proxy in dev (/api -> backend). Falls back to direct URL if needed.
export const API_BASE = import.meta.env.VITE_API_URL || '';

export const apiUrl = (path) => `${API_BASE}${path}`;

export const parseApiError = async (res, fallback = 'Request failed') => {
  try {
    const data = await res.json();
    const detail = data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((item) => item?.msg || JSON.stringify(item)).join(', ');
    }
    return fallback;
  } catch {
    return fallback;
  }
};
