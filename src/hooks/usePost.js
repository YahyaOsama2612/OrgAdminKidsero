import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/axios';
import { toast } from 'sonner';
import { errorDetails, errorMessage } from '@/lib/errors';
import useLangStore from '@/store/useLangStore';
import { translate } from '@/lib/i18n';

export const usePost = (url, method = 'post', onSuccessKey) => {
    const lang = useLangStore((state) => state.lang);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload) => {
            const { data } = await api[method](url, payload);
            return data;
        },
        onSuccess: () => {
            if (onSuccessKey) {
                queryClient.invalidateQueries({ queryKey: [onSuccessKey] });
            }
            toast.success(translate(lang, "Saved"));
        },
        onError: (error) => {
            toast.error(errorMessage(error), { description: errorDetails(error) });
        },
    });
};
