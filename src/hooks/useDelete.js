import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/errors';
import useLangStore from '@/store/useLangStore';
import { translate } from '@/lib/i18n';

export const useDelete = (url, onSuccessKey) => {
    const lang = useLangStore((state) => state.lang);
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const { data } = await api.delete(`${url}/${id}`);
            return data;
        },
        onSuccess: () => {
            if (onSuccessKey) {
                queryClient.invalidateQueries({ queryKey: [onSuccessKey] });
            }
            toast.success(translate(lang, "Deleted"));
        },
        onError: (error) => {
            // e.g. 409 when the record is still in use
            toast.error(errorMessage(error));
        },
    });
};