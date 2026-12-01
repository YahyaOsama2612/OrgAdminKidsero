import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/errors';

export const useDelete = (url, onSuccessKey) => {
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
            toast.success("Deleted");
        },
        onError: (error) => {
            // e.g. 409 when the record is still in use
            toast.error(errorMessage(error));
        },
    });
};