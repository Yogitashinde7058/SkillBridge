const AUTH_KEY = "skillbridge_auth";

export function saveAuth(data) {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(data));
}

export function getAuth() {
    try {
        return JSON.parse(sessionStorage.getItem(AUTH_KEY));
    } catch {
        return null;
    }
}

export function getToken() {
    return getAuth()?.token || null;
}

export function clearAuth() {
    sessionStorage.removeItem(AUTH_KEY);
}