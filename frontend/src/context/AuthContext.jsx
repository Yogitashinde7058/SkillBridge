import { createContext, useContext, useState } from "react";
import { loginUser, registerUser } from "../services/authService";
import { saveAuth, getAuth, clearAuth } from "../utils/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getAuth);

    async function login(data) {
        const result = await loginUser(data);
        saveAuth(result);
        setUser(result);
        return result;
    }

    async function register(data) {
        const result = await registerUser(data);
        saveAuth(result);
        setUser(result);
        return result;
    }

    function logout() {
        clearAuth();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{
            user,
            login,
            register,
            logout,
            isAuthenticated: Boolean(user?.token)
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}