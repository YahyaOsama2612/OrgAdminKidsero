import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';
import { API } from '@/config/api';
import { errorMessage } from '@/lib/errors';

export const useLogin = () => {
    const setLogin = useAuthStore((state) => state.setLogin);

    return useMutation({
        mutationFn: async (credentials) => {
            const { data } = await api.post(`${API}/login`, credentials);
            return data;
        },
        onSuccess: (res) => {
            // Response: { data: { token, user: { username, email, rolename, permissions } } }
            const userData = res.data.user;
            const token = res.data.token;

            setLogin(userData, token);
            toast.success(`Welcome ${userData.username || userData.email || ''}`);
        },
        onError: (error) => {
            toast.error(
                error?.response?.status === 401
                    ? 'Email or password is incorrect.'
                    : errorMessage(error, 'Error occurred'),
            );
        },
    });
};
