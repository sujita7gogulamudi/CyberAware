import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as authService from '../services/authService';

interface User {
    id: string;
    username: string;
    email?: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    initRegistration: (email: string, password: string) => Promise<void>;
    verifyRegistration: (email: string, otp: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('user');
        const storedExpires = localStorage.getItem('tokenExpires');
        if (storedExpires && Date.now() > parseInt(storedExpires)) {
            return null;
        }
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const [token, setToken] = useState<string | null>(() => {
        const storedToken = localStorage.getItem('token');
        const storedExpires = localStorage.getItem('tokenExpires');
        if (storedExpires && Date.now() > parseInt(storedExpires)) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('tokenExpires');
            return null;
        }
        return storedToken;
    });

    const [expiresAt, setExpiresAt] = useState<number | null>(() => {
        const storedExpires = localStorage.getItem('tokenExpires');
        if (storedExpires && Date.now() > parseInt(storedExpires)) {
            return null;
        }
        return storedExpires ? parseInt(storedExpires) : null;
    });

    // Auto refresh token
    useEffect(() => {
        if (token && expiresAt) {
            // If already expired, logout
            if (Date.now() > expiresAt) {
                logout();
                return;
            }

            const timeUntilExpiry = expiresAt - Date.now();
            // Refresh if less than 1 day remaining
            if (timeUntilExpiry < 24 * 60 * 60 * 1000) {
                const refreshTimer = setTimeout(async () => {
                    try {
                        const data = await authService.refreshToken(token);
                        if (data) {
                            const newExpiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000);
                            updateAuth(data.token, user, newExpiresAt);
                        } else {
                            logout();
                        }
                    } catch (error) {
                        console.error('Failed to refresh token:', error);
                        logout();
                    }
                }, Math.max(0, timeUntilExpiry - 60000)); // Refresh 1 minute before expiry

                return () => clearTimeout(refreshTimer);
            }
        }
    }, [token, expiresAt]);

    const updateAuth = (newToken: string, newUser: User | null, newExpiresAt: number) => {
        setToken(newToken);
        setUser(newUser);
        setExpiresAt(newExpiresAt);

        localStorage.setItem('token', newToken);
        localStorage.setItem('tokenExpires', newExpiresAt.toString());
        if (newUser) {
            localStorage.setItem('user', JSON.stringify(newUser));
        }
    };

    const login = async (username: string, password: string) => {
        const data = await authService.loginUser(username, password);
        const newExpiresAt = Date.now() + (24 * 60 * 60 * 1000);
        updateAuth(data.token, data.user, newExpiresAt);
    };

    const register = async (username: string, password: string) => {
        const data = await authService.registerUser(username, password);
        const newExpiresAt = Date.now() + (24 * 60 * 60 * 1000);
        updateAuth(data.token, data.user, newExpiresAt);
    };

    const initRegistration = async (email: string, password: string) => {
        await authService.initRegistration(email, password);
    };

    const verifyRegistration = async (email: string, otp: string) => {
        const data = await authService.verifyRegistration(email, otp);
        const newExpiresAt = Date.now() + (24 * 60 * 60 * 1000);
        updateAuth(data.token, data.user, newExpiresAt);
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        setExpiresAt(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('tokenExpires');
    };

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, initRegistration, verifyRegistration, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
