import axios from 'axios';

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api',

    timeout: 15000,

    headers: {
        'Content-Type': 'application/json'
    }
});

let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization =
            `Bearer ${accessToken}`;
    }

    return config;
});

api.interceptors.response.use(
    response => response,

    error => {
        if (
            error.response?.status === 401 &&
            accessToken
        ) {
            accessToken = null;

            window.dispatchEvent(
                new Event('auth:expired')
            );
        }

        return Promise.reject(error);
    }
);

export const getErrorMessage = (error) => {
    if (!error.response) {
        return 'Unable to connect to the server. Please try again.';
    }

    return error.response.data?.message ||
        'Something went wrong. Please try again.';
};

export default api;