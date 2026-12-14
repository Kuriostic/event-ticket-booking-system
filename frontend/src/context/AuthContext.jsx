import {
    useState,
    useEffect
} from 'react';

import api, {
    setAccessToken
} from '../api/axios';

import { AuthContext } from './authContextBase.js';
export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const login = async credentials => {

        const response = await api.post(
            '/auth/login',
            credentials
        );

        const {
            token,
            user: authenticatedUser
        } = response.data;

        setAccessToken(token);
        setUser(authenticatedUser);

        return authenticatedUser;
    };

    const register = async credentials => {

        const response = await api.post(
            '/auth/register',
            credentials
        );

        return response.data;
    };

    const logout = () => {

        setAccessToken(null);
        setUser(null);
    };

    useEffect(() => {

        const handleExpired = () => {
            setAccessToken(null);
            setUser(null);
        };

        window.addEventListener(
            'auth:expired',
            handleExpired
        );

        return () => {

            window.removeEventListener(
                'auth:expired',
                handleExpired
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