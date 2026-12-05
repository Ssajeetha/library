import { getAuth } from './auth.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function apiRequest(path, method = 'GET', body = null) {
    const auth = getAuth();
    const headers = { 'Content-Type': 'application/json' };

    if (auth?.token) {
        headers['Authorization'] = 'Bearer ' + auth.token;
    }

    const options = { method, headers };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(API_URL + path, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}
