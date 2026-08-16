import { useState, useCallback } from "react";
import { usePaginatedQuery, useCreateMutation, useUpdateMutation, useDeleteMutation } from "./useApi";
import API from "../services/api";
import { queryKeys } from "../services/queryClient";

// API functions
const membersApi = {
    getAll: (params = {}) => API.get("/members", { params }).then((res) => res.data),
    getById: (id) => API.get(`/members/${id}`).then((res) => res.data),
    create: (data) => API.post("/members", data).then((res) => res.data),
    update: (id, data) => API.put(`/members/${id}`, data).then((res) => res.data),
    delete: (id) => API.delete(`/members/${id}`).then((res) => res.data),
    bulkDelete: (ids) => API.post("/members/bulk-delete", { ids }).then((res) => res.data),
    bulkActivate: (ids) => API.post("/members/bulk-activate", { ids }).then((res) => res.data),
    bulkDeactivate: (ids) => API.post("/members/bulk-deactivate", { ids }).then((res) => res.data),
    import: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return API.post("/members/import", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        }).then((res) => res.data);
    },
    export: (params = {}) => API.get("/members/export", { params, responseType: "blob" }).then((res) => res.data),
};

/**
 * Hook for fetching paginated members list
 */
export const useMembers = (params = {}) => {
    const query = usePaginatedQuery(
        queryKeys.members(params),
        () => membersApi.getAll(params),
        {
            enabled: true,
            placeholderData: (previousData) => previousData,
        }
    );

    return query;
};

/**
 * Hook for fetching a single member
 */
export const useMember = (id, options = {}) => {
    return usePaginatedQuery(
        queryKeys.member(id),
        () => membersApi.getById(id),
        {
            enabled: !!id,
            ...options,
        }
    );
};

/**
 * Hook for creating a member
 */
export const useCreateMember = (options = {}) => {
    return useCreateMutation(
        (data) => membersApi.create(data),
        queryKeys.members(),
        {
            successMessage: (data) => `Member "${data.name}" created successfully`,
            optimisticAdd: (newData) => ({
                ...newData,
                _id: `temp-${Date.now()}`,
                createdAt: new Date().toISOString(),
            }),
            ...options,
        }
    );
};

/**
 * Hook for updating a member
 */
export const useUpdateMember = (options = {}) => {
    return useUpdateMutation(
        ({ id, data }) => membersApi.update(id, data),
        queryKeys.members(),
        {
            successMessage: (data) => `Member "${data.name}" updated successfully`,
            optimisticUpdate: true,
            ...options,
        }
    );
};

/**
 * Hook for deleting a member
 */
export const useDeleteMember = (options = {}) => {
    return useDeleteMutation(
        (id) => membersApi.delete(id),
        queryKeys.members(),
        {
            successMessage: "Member deleted successfully",
            optimisticRemove: true,
            ...options,
        }
    );
};

/**
 * Hook for bulk operations on members
 */
export const useBulkMemberActions = () => {
    const queryClient = useQueryClient();

    const bulkDelete = useMutation({
        mutationFn: (ids) => membersApi.bulkDelete(ids),
        onSuccess: (data, ids) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.members() });
            // Show success toast
        },
        onError: (error) => {
            // Show error toast
        },
    });

    const bulkActivate = useMutation({
        mutationFn: (ids) => membersApi.bulkActivate(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.members() });
        },
    });

    const bulkDeactivate = useMutation({
        mutationFn: (ids) => membersApi.bulkDeactivate(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.members() });
        },
    });

    return { bulkDelete, bulkActivate, bulkDeactivate };
};

/**
 * Hook for member import/export
 */
export const useMemberImportExport = () => {
    const importMember = useMutation({
        mutationFn: (file) => membersApi.import(file),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.members() });
            // Show success toast
        },
        onError: (error) => {
            // Show error toast
        },
    });

    const exportMembers = useMutation({
        mutationFn: (params) => membersApi.export(params),
        onSuccess: (blob, params) => {
            // Create download link
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `members-${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        },
        onError: (error) => {
            // Show error toast
        },
    });

    return { importMember, exportMembers };
};

/**
 * Hook for member search with debouncing
 */
export const useMemberSearch = (initialParams = {}) => {
    const [searchParams, setSearchParams] = useState({
        page: 1,
        limit: 20,
        search: "",
        status: "",
        membership: "",
        branch: "",
        sortBy: "createdAt",
        sortOrder: "desc",
        ...initialParams,
    });

    const query = useMembers(searchParams);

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
            membership: "",
            branch: "",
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

export default useMembers;