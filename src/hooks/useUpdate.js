import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import { toast } from "sonner";
import { errorDetails, errorMessage } from "@/lib/errors";

export const useUpdate = (url, onSuccessKey) => {
  const queryClient = useQueryClient();

  return useMutation({
    // customUrl: when passed it is used as-is, otherwise `${url}/${id}`
    mutationFn: async ({ id, payload, customUrl }) => {
      const targetUrl = customUrl ? customUrl : id ? `${url}/${id}` : url;

      const { data } = await api.put(targetUrl, payload);
      return data;
    },
    onSuccess: () => {
      if (onSuccessKey) {
        queryClient.invalidateQueries({ queryKey: [onSuccessKey] });
      }
      toast.success("Changes saved");
    },
    onError: (error) => {
      toast.error(errorMessage(error), { description: errorDetails(error) });
    },
  });
};
