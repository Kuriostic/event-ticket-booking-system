import {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import api, {
    setAccessToken
} from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const login = async (credentials) => {
        const response = await api.post(
            '/auth/login',
            credentials
        );

        const { token, user } = response.data;

        setAccessToken(token);
        setUser(user);

        return user;
    };

    const register = async (details) => {
        const response = await api.post(
            '/auth/register',
            details
        );

        return response.data;
    };

    const logout = () => {
        setAccessToken(null);
        setUser(null);
    };

    useEffect(() => {
        const handleExpiration = () => {
            setAccessToken(null);
            setUser(null);
        };

        window.addEventListener(
            'auth:expired',
            handleExpiration
        );

        return () => {
            window.removeEventListener(
                'auth:expired',
                handleExpiration
            );
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user),
                isAdmin: user?.role === 'admin'
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;
}