import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';
import { API } from '@/config/api';
import { errorMessage } from '@/lib/errors';
import useLangStore from '@/store/useLangStore';
import { translate } from '@/lib/i18n';

export const useLogin = () => {
    const setLogin = useAuthStore((state) => state.setLogin);
    const lang = useLangStore((state) => state.lang);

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
            toast.success(translate(lang, "Welcome {{name}}", { name: userData.username || userData.email || '' }));
        },
        onError: (error) => {
            toast.error(
                error?.response?.status === 401
                    ? translate(lang, 'Email or password is incorrect.')
                    : errorMessage(error, translate(lang, 'Error occurred')),
            );
        },
    });
};
