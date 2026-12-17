// The API base URL is configurable via a global set in index.html or defaults to loopback.
declare const window: any;
export const API_BASE: string = (typeof window !== 'undefined' && window.__API_BASE__) || 'http://127.0.0.1:3000/api';
