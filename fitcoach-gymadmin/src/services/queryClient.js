import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Cache data for 5 minutes
            staleTime: 1000 * 60 * 5,
            // Keep unused data in cache for 10 minutes
            gcTime: 1000 * 60 * 10,
            // Retry failed requests 2 times
            retry: 2,
            // Retry delay with exponential backoff
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
            // Refetch on window focus
            refetchOnWindowFocus: false,
            // Refetch on reconnect
            refetchOnReconnect: true,
            // Don't refetch on mount if data is fresh
            refetchOnMount: "always",
        },
        mutations: {
            // Retry mutations 1 time
            retry: 1,
            // Retry delay
            retryDelay: 1000,
        },
    },
});

// Query key factories for consistent caching
export const queryKeys = {
    // Auth
    profile: () => ["profile"],

    // Dashboard
    dashboardStats: () => ["dashboard", "stats"],
    revenueChart: (year) => ["dashboard", "revenue", year],
    memberGrowthChart: (year) => ["dashboard", "member-growth", year],
    attendanceChart: () => ["dashboard", "attendance"],
    membershipDistribution: () => ["dashboard", "membership-distribution"],
    recentMembers: (limit) => ["dashboard", "recent-members", limit],
    recentPayments: (limit) => ["dashboard", "recent-payments", limit],
    recentAttendance: (limit) => ["dashboard", "recent-attendance", limit],

    // Members
    members: (params = {}) => ["members", params],
    member: (id) => ["members", id],

    // Memberships
    memberships: (params = {}) => ["memberships", params],
    membership: (id) => ["memberships", id],
    memberMemberships: (memberId) => ["memberships", "member", memberId],

    // Branches
    branches: () => ["branches"],
    branch: (id) => ["branches", id],

    // Branch Requests
    branchRequests: (params = {}) => ["branch-requests", params],
    myBranchRequests: (params = {}) => ["branch-requests", "my-requests", params],
    branchRequest: (id) => ["branch-requests", id],

    // Users/Staff
    users: (params = {}) => ["users", params],
    user: (id) => ["users", id],
    trainers: () => ["users", "trainers"],

    // Roles & Permissions
    roles: () => ["roles"],
    role: (id) => ["roles", id],
    permissions: () => ["roles", "permissions"],

    // Workouts & Exercises
    workouts: (params = {}) => ["workouts", params],
    workout: (id) => ["workouts", id],
    exercises: () => ["exercises"],
    exercise: (id) => ["exercises", id],

    // Diets & Foods
    diets: (params = {}) => ["diets", params],
    diet: (id) => ["diets", id],
    foods: (params = {}) => ["foods", params],
    food: (id) => ["foods", id],

    // Attendance
    attendance: (params = {}) => ["attendance", params],

    // Payments
    payments: (params = {}) => ["payments", params],
    payment: (id) => ["payments", id],

    // Expenses
    expenses: (params = {}) => ["expenses", params],
    expense: (id) => ["expenses", id],

    // Inventory & Products
    inventory: (params = {}) => ["inventory", params],
    inventoryItem: (id) => ["inventory", id],

    // Suppliers
    suppliers: (params = {}) => ["suppliers", params],
    supplier: (id) => ["suppliers", id],

    // Purchases
    purchases: (params = {}) => ["purchases", params],
    purchase: (id) => ["purchases", id],

    // Sales
    sales: (params = {}) => ["sales", params],
    sale: (id) => ["sales", id],

    // Progress
    progressLogs: (memberId, params = {}) => ["progress", memberId, params],
    progressLog: (id) => ["progress", id],

    // Membership Plans
    membershipPlans: (params = {}) => ["membership-plans", params],
    membershipPlan: (id) => ["membership-plans", id],

    // Reports
    reports: (type = "summary") => ["reports", type],

    // Settings
    settings: () => ["settings"],
};

// Helper to invalidate related queries
export const invalidateQueries = (queryClient, keyPrefix) => {
    queryClient.invalidateQueries({ queryKey: keyPrefix });
};

// Optimistic update helpers
export const optimisticUpdate = {
    // For list updates (add item)
    addToList: (queryClient, queryKey, newItem, getId = (item) => item._id) => {
        queryClient.setQueryData(queryKey, (old) => {
            if (!old) return { data: [newItem], total: 1 };
            if (old.data) {
                return { ...old, data: [newItem, ...old.data], total: (old.total || 0) + 1 };
            }
            return [newItem, ...old];
        });
    },

    // For list updates (remove item)
    removeFromList: (queryClient, queryKey, itemId, getId = (item) => item._id) => {
        queryClient.setQueryData(queryKey, (old) => {
            if (!old) return old;
            if (old.data) {
                return {
                    ...old,
                    data: old.data.filter((item) => getId(item) !== itemId),
                    total: Math.max(0, (old.total || 0) - 1),
                };
            }
            return old.filter((item) => getId(item) !== itemId);
        });
    },

    // For list updates (update item)
    updateInList: (queryClient, queryKey, updatedItem, getId = (item) => item._id) => {
        queryClient.setQueryData(queryKey, (old) => {
            if (!old) return old;
            if (old.data) {
                return {
                    ...old,
                    data: old.data.map((item) =>
                        getId(item) === getId(updatedItem) ? updatedItem : item
                    ),
                };
            }
            return old.map((item) =>
                getId(item) === getId(updatedItem) ? updatedItem : item
            );
        });
    },

    // For single item updates
    updateItem: (queryClient, queryKey, updatedItem) => {
        queryClient.setQueryData(queryKey, updatedItem);
    },
};

export default queryClient;