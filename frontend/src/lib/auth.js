const AUTH_KEY = 'ghostrider_auth';

export function saveAuth(data) {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(data));
}

export function getAuth() {
    const raw = sessionStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
}

export function clearAuth() {
    sessionStorage.removeItem(AUTH_KEY);
}
