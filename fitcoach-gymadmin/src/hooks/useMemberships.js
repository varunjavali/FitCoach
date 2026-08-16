import { useState, useCallback } from "react";
import { usePaginatedQuery, useCreateMutation, useUpdateMutation, useDeleteMutation } from "./useApi";
import API from "../services/api";
import { queryKeys } from "../services/queryClient";

// API functions
const membershipsApi = {
    getAll: (params = {}) => API.get("/memberships", { params }).then((res) => res.data),
    getById: (id) => API.get(`/memberships/${id}`).then((res) => res.data),
    create: (data) => API.post("/memberships", data).then((res) => res.data),
    update: (id, data) => API.put(`/memberships/${id}`, data).then((res) => res.data),
    delete: (id) => API.delete(`/memberships/${id}`).then((res) => res.data),
    renew: (id, data) => API.post(`/memberships/${id}/renew`, data).then((res) => res.data),
    freeze: (id, data) => API.post(`/memberships/${id}/freeze`, data).then((res) => res.data),
    unfreeze: (id) => API.post(`/memberships/${id}/unfreeze`).then((res) => res.data),
    cancel: (id, data) => API.post(`/memberships/${id}/cancel`, data).then((res) => res.data),
    getMemberMemberships: (memberId, params = {}) =>
        API.get(`/members/${memberId}/memberships`, { params }).then((res) => res.data),
};

/**
 * Hook for fetching paginated memberships list
 */
export const useMemberships = (params = {}) => {
    const query = usePaginatedQuery(
        queryKeys.memberships(params),
        () => membershipsApi.getAll(params),
        {
            enabled: true,
            placeholderData: (previousData) => previousData,
        }
    );

    return query;
};

/**
 * Hook for fetching a single membership
 */
export const useMembership = (id, options = {}) => {
    return usePaginatedQuery(
        queryKeys.membership(id),
        () => membershipsApi.getById(id),
        {
            enabled: !!id,
            ...options,
        }
    );
};

/**
 * Hook for fetching a member's memberships
 */
export const useMemberMemberships = (memberId, params = {}) => {
    return usePaginatedQuery(
        queryKeys.memberMemberships(memberId),
        () => membershipsApi.getMemberMemberships(memberId, params),
        {
            enabled: !!memberId,
        }
    );
};

/**
 * Hook for creating a membership
 */
export const useCreateMembership = (options = {}) => {
    return useCreateMutation(
        (data) => membershipsApi.create(data),
        queryKeys.memberships(),
        {
            successMessage: (data) => `Membership for "${data.memberName || data.member}" created successfully`,
            optimisticAdd: (newData) => ({
                ...newData,
                _id: `temp-${Date.now()}`,
                createdAt: new Date().toISOString(),
                status: "active",
            }),
            ...options,
        }
    );
};

/**
 * Hook for updating a membership
 */
export const useUpdateMembership = (options = {}) => {
    return useUpdateMutation(
        ({ id, data }) => membershipsApi.update(id, data),
        queryKeys.memberships(),
        {
            successMessage: "Membership updated successfully",
            optimisticUpdate: true,
            ...options,
        }
    );
};

/**
 * Hook for deleting a membership
 */
export const useDeleteMembership = (options = {}) => {
    return useDeleteMutation(
        (id) => membershipsApi.delete(id),
        queryKeys.memberships(),
        {
            successMessage: "Membership deleted successfully",
            optimisticRemove: true,
            ...options,
        }
    );
};

/**
 * Hook for membership actions (renew, freeze, unfreeze, cancel)
 */
export const useMembershipActions = () => {
    const queryClient = useQueryClient();

    const renew = useMutation({
        mutationFn: ({ id, data }) => membershipsApi.renew(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.memberships() });
            queryClient.invalidateQueries({ queryKey: queryKeys.membership(data._id) });
        },
    });

    const freeze = useMutation({
        mutationFn: ({ id, data }) => membershipsApi.freeze(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.memberships() });
            queryClient.invalidateQueries({ queryKey: queryKeys.membership(data._id) });
        },
    });

    const unfreeze = useMutation({
        mutationFn: (id) => membershipsApi.unfreeze(id),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.memberships() });
            queryClient.invalidateQueries({ queryKey: queryKeys.membership(data._id) });
        },
    });

    const cancel = useMutation({
        mutationFn: ({ id, data }) => membershipsApi.cancel(id, data),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.memberships() });
            queryClient.invalidateQueries({ queryKey: queryKeys.membership(data._id) });
        },
    });

    return { renew, freeze, unfreeze, cancel };
};

/**
 * Hook for membership search with debouncing
 */
export const useMembershipSearch = (initialParams = {}) => {
    const [searchParams, setSearchParams] = useState({
        page: 1,
        limit: 20,
        search: "",
        status: "",
        plan: "",
        branch: "",
        member: "",
        sortBy: "createdAt",
        sortOrder: "desc",
        ...initialParams,
    });

    const query = useMemberships(searchParams);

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
            status: "",
            plan: "",
            branch: "",
            member: "",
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

export default useMemberships;