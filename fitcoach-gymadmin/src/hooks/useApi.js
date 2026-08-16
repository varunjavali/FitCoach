import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSuccessToast } from "../components/common";
import API from "../services/api";

/**
 * Base hook for API calls with consistent error handling
 */
export const useApiCall = (apiCall, options = {}) => {
    const { showToast } = useSuccessToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: apiCall,
        onSuccess: (data, variables, context) => {
            // Show success toast if provided
            if (options.successMessage) {
                const message = typeof options.successMessage === "function"
                    ? options.successMessage(data, variables)
                    : options.successMessage;
                showToast(message);
            }
            // Invalidate queries if provided
            if (options.invalidateKeys) {
                options.invalidateKeys.forEach((key) => {
                    queryClient.invalidateQueries({ queryKey: key });
                });
            }
            // Call custom onSuccess
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            // Show error toast
            const errorMessage = error.userMessage || error.message || "An error occurred";
            showToast(errorMessage, { severity: "error", autoClose: 8000 });
            // Call custom onError
            options.onError?.(error, variables, context);
        },
        ...options,
    });
};

/**
 * Hook for GET requests with React Query
 */
export const useApiQuery = (queryKey, apiCall, options = {}) => {
    return useQuery({
        queryKey,
        queryFn: apiCall,
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 10, // 10 minutes
        retry: 2,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        ...options,
    });
};

/**
 * Hook for paginated list queries
 */
export const usePaginatedQuery = (queryKey, apiCall, options = {}) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey,
        queryFn: apiCall,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        retry: 2,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        ...options,
    });

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey });
    };

    const setData = (updater) => {
        queryClient.setQueryData(queryKey, updater);
    };

    return {
        ...query,
        invalidate,
        setData,
    };
};

/**
 * Hook for create mutations with optimistic updates
 */
export const useCreateMutation = (apiCall, queryKey, options = {}) => {
    const { showToast } = useSuccessToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: apiCall,
        onMutate: async (newData) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey });

            // Snapshot previous value
            const previousData = queryClient.getQueryData(queryKey);

            // Optimistically update
            if (options.optimisticAdd) {
                queryClient.setQueryData(queryKey, (old) => {
                    const newItem = options.optimisticAdd(newData);
                    if (!old) return { data: [newItem], total: 1 };
                    if (old.data) {
                        return { ...old, data: [newItem, ...old.data], total: (old.total || 0) + 1 };
                    }
                    return [newItem, ...old];
                });
            }

            return { previousData };
        },
        onSuccess: (data, variables, context) => {
            // Replace optimistic item with server response
            if (options.optimisticAdd) {
                queryClient.setQueryData(queryKey, (old) => {
                    if (!old) return old;
                    if (old.data) {
                        return {
                            ...old,
                            data: old.data.map((item) =>
                                item._id === data._id || item.id === data.id ? data : item
                            ),
                        };
                    }
                    return old.map((item) =>
                        item._id === data._id || item.id === data.id ? data : item
                    );
                });
            }

            if (options.successMessage) {
                const message = typeof options.successMessage === "function"
                    ? options.successMessage(data, variables)
                    : options.successMessage;
                showToast(message);
            }

            if (options.invalidateKeys) {
                options.invalidateKeys.forEach((key) => {
                    queryClient.invalidateQueries({ queryKey: key });
                });
            } else {
                queryClient.invalidateQueries({ queryKey });
            }

            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            // Rollback optimistic update
            if (context?.previousData) {
                queryClient.setQueryData(queryKey, context.previousData);
            }

            const errorMessage = error.userMessage || error.message || "Failed to create";
            showToast(errorMessage, { severity: "error", autoClose: 8000 });
            options.onError?.(error, variables, context);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey });
        },
        ...options,
    });
};

/**
 * Hook for update mutations with optimistic updates
 */
export const useUpdateMutation = (apiCall, queryKey, options = {}) => {
    const { showToast } = useSuccessToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: apiCall,
        onMutate: async (updatedData) => {
            await queryClient.cancelQueries({ queryKey });

            const previousData = queryClient.getQueryData(queryKey);

            if (options.optimisticUpdate) {
                queryClient.setQueryData(queryKey, (old) => {
                    if (!old) return old;
                    if (old.data) {
                        return {
                            ...old,
                            data: old.data.map((item) =>
                                item._id === updatedData._id || item.id === updatedData.id
                                    ? { ...item, ...updatedData }
                                    : item
                            ),
                        };
                    }
                    return old.map((item) =>
                        item._id === updatedData._id || item.id === updatedData.id
                            ? { ...item, ...updatedData }
                            : item
                    );
                });
            }

            return { previousData };
        },
        onSuccess: (data, variables, context) => {
            if (options.successMessage) {
                const message = typeof options.successMessage === "function"
                    ? options.successMessage(data, variables)
                    : options.successMessage;
                showToast(message);
            }

            if (options.invalidateKeys) {
                options.invalidateKeys.forEach((key) => {
                    queryClient.invalidateQueries({ queryKey: key });
                });
            } else {
                queryClient.invalidateQueries({ queryKey });
            }

            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            if (context?.previousData) {
                queryClient.setQueryData(queryKey, context.previousData);
            }

            const errorMessage = error.userMessage || error.message || "Failed to update";
            showToast(errorMessage, { severity: "error", autoClose: 8000 });
            options.onError?.(error, variables, context);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey });
        },
        ...options,
    });
};

/**
 * Hook for delete mutations with optimistic updates
 */
export const useDeleteMutation = (apiCall, queryKey, options = {}) => {
    const { showToast } = useSuccessToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: apiCall,
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey });

            const previousData = queryClient.getQueryData(queryKey);

            if (options.optimisticRemove) {
                queryClient.setQueryData(queryKey, (old) => {
                    if (!old) return old;
                    if (old.data) {
                        return {
                            ...old,
                            data: old.data.filter((item) => item._id !== id && item.id !== id),
                            total: Math.max(0, (old.total || 0) - 1),
                        };
                    }
                    return old.filter((item) => item._id !== id && item.id !== id);
                });
            }

            return { previousData };
        },
        onSuccess: (data, variables, context) => {
            if (options.successMessage) {
                const message = typeof options.successMessage === "function"
                    ? options.successMessage(data, variables)
                    : options.successMessage;
                showToast(message);
            }

            if (options.invalidateKeys) {
                options.invalidateKeys.forEach((key) => {
                    queryClient.invalidateQueries({ queryKey: key });
                });
            } else {
                queryClient.invalidateQueries({ queryKey });
            }

            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            if (context?.previousData) {
                queryClient.setQueryData(queryKey, context.previousData);
            }

            const errorMessage = error.userMessage || error.message || "Failed to delete";
            showToast(errorMessage, { severity: "error", autoClose: 8000 });
            options.onError?.(error, variables, context);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey });
        },
        ...options,
    });
};

/**
 * Hook for batch operations
 */
export const useBatchMutation = (apiCall, queryKey, options = {}) => {
    const { showToast } = useSuccessToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: apiCall,
        onSuccess: (data, variables, context) => {
            if (options.successMessage) {
                const message = typeof options.successMessage === "function"
                    ? options.successMessage(data, variables)
                    : options.successMessage;
                showToast(message);
            }

            if (options.invalidateKeys) {
                options.invalidateKeys.forEach((key) => {
                    queryClient.invalidateQueries({ queryKey: key });
                });
            } else {
                queryClient.invalidateQueries({ queryKey });
            }

            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const errorMessage = error.userMessage || error.message || "Operation failed";
            showToast(errorMessage, { severity: "error", autoClose: 8000 });
            options.onError?.(error, variables, context);
        },
        ...options,
    });
};

export default useApiCall;