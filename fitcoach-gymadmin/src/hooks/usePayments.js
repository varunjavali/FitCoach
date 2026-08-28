import { useState, useCallback } from "react";
import { usePaginatedQuery, useCreateMutation, useUpdateMutation, useDeleteMutation } from "./useApi";
import API from "../services/api";
import { queryKeys } from "../services/queryClient";

// API functions
const paymentsApi = {
    getAll: (params = {}) => API.get("/payments", { params }).then((res) => res.data),
    getById: (id) => API.get(`/payments/${id}`).then((res) => res.data),
    create: (data) => API.post("/payments", data).then((res) => res.data),
    update: (id, data) => API.put(`/payments/${id}`, data).then((res) => res.data),
    delete: (id) => API.delete(`/payments/${id}`).then((res) => res.data),
    refund: (id, data) => API.post(`/payments/${id}/refund`, data).then((res) => res.data),
    getMemberPayments: (memberId, params = {}) =>
        API.get(`/members/${memberId}/payments`, { params }).then((res) => res.data),
};

/**
 * Hook for fetching paginated payments list
 */
export const usePayments = (params = {}) => {
    const query = usePaginatedQuery(
        queryKeys.payments(params),
        () => paymentsApi.getAll(params),
        {
            enabled: true,
            placeholderData: (previousData) => previousData,
        }
    );

    return query;
};

/**
 * Hook for fetching a single payment
 */
export const usePayment = (id, options = {}) => {
    return usePaginatedQuery(
        queryKeys.payment(id),
        () => paymentsApi.getById(id),
        {
            enabled: !!id,
            ...options,
        }
    );
};

/**
 * Hook for fetching a member's payments
 */
export const useMemberPayments = (memberId, params = {}) => {
    return usePaginatedQuery(
        ["payments", "member", memberId, params],
        () => paymentsApi.getMemberPayments(memberId, params),
        {
            enabled: !!memberId,
        }
    );
};

/**
 * Hook for creating a payment
 */
export const useCreatePayment = (options = {}) => {
    return useCreateMutation(
        (data) => paymentsApi.create(data),
        queryKeys.payments(),
        {
            successMessage: (data) => `Payment of ₹${data.amount} recorded successfully`,
            optimisticAdd: (newData) => ({
                ...newData,
                _id: `temp-${Date.now()}`,
                createdAt: new Date().toISOString(),
                status: "completed",
            }),
            ...options,
        }
    );
};

/**
 * Hook for updating a payment
 */
export const useUpdatePayment = (options = {}) => {
    return useUpdateMutation(
        ({ id, data }) => paymentsApi.update(id, data),
        queryKeys.payments(),
        {
            successMessage: "Payment updated successfully",
            optimisticUpdate: true,
            ...options,
        }
    );
};

/**
 * Hook for deleting a payment
 */
export const useDeletePayment = (options = {}) => {
    return useDeleteMutation(
        (id) => paymentsApi.delete(id),
        queryKeys.payments(),
        {
            successMessage: "Payment deleted successfully",
            optimisticRemove: true,
            ...options,
        }
    );
};

/**
 * Hook for payment refund
 */
export const useRefundPayment = (options = {}) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => paymentsApi.refund(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.payments() });
            queryClient.invalidateQueries({ queryKey: queryKeys.payment(data._id) });
        },
        ...options,
    });
};

/**
 * Hook for payment search with debouncing
 */
export const usePaymentSearch = (initialParams = {}) => {
    const [searchParams, setSearchParams] = useState({
        page: 1,
        limit: 20,
        search: "",
        method: "",
        status: "",
        member: "",
        dateFrom: "",
        dateTo: "",
        sortBy: "createdAt",
        sortOrder: "desc",
        ...initialParams,
    });

    const query = usePayments(searchParams);

    const updateSearch = useCallback((newParams) => {
        setSearchParams((prev) => ({
            ...prev,
            ...newParams,
            page: newParams.page || 1,
        }));
    }, []);

    const setPage = useCallback((page) => {
        setSearchParams((prev) => ({ ...prev, page }));
    }, []);

    const setSort = useCallback((sortBy, sortOrder) => {
        setSearchParams((prev) => ({ ...prev, sortBy, sortOrder }));
    }, []);

    const clearFilters = useCallback(() => {
        setSearchParams((prev) => ({
            ...prev,
            search: "",
            method: "",
            status: "",
            member: "",
            dateFrom: "",
            dateTo: "",
            page: 1,
        }));
    }, []);

    return {
        ...query,
        searchParams,
        updateSearch,
        setPage,
        setSort,
        clearFilters,
    };
};

export default usePayments;