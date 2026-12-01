import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
});

api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Expired or invalid token -> back to the login page
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLogin = error?.config?.url?.endsWith('/login');
        if (error?.response?.status === 401 && !isLogin) {
            useAuthStore.getState().setLogout();
        }
        return Promise.reject(error);
    }
);

export default api;
