import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as saasService from "../services/saasService";

// Query Key Factory for Super Admin SaaS Data
export const saasKeys = {
  all: ["saas"],
  dashboard: () => [...saasKeys.all, "dashboard"],
  gyms: (status, search) => [...saasKeys.all, "gyms", { status, search }],
  plans: () => [...saasKeys.all, "plans"],
  subscriptions: () => [...saasKeys.all, "subscriptions"],
  tickets: (filter) => [...saasKeys.all, "tickets", filter],
  auditLogs: (search) => [...saasKeys.all, "auditLogs", search],
  licenses: () => [...saasKeys.all, "licenses"],
  reports: () => [...saasKeys.all, "reports"],
};

// Dashboard Stats Hook
export const useDashboardStats = () => {
  return useQuery({
    queryKey: saasKeys.dashboard(),
    queryFn: saasService.getDashboardStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Gyms List Hook
export const useGyms = (status = "All", search = "") => {
  return useQuery({
    queryKey: saasKeys.gyms(status, search),
    queryFn: () => saasService.getGyms(status, search),
    staleTime: 1000 * 60 * 2,
  });
};

// Plans List Hook
export const usePlans = () => {
  return useQuery({
    queryKey: saasKeys.plans(),
    queryFn: saasService.getPlans,
    staleTime: 1000 * 60 * 10,
  });
};

// Subscriptions Hook
export const useSubscriptions = () => {
  return useQuery({
    queryKey: saasKeys.subscriptions(),
    queryFn: saasService.getSubscriptions,
    staleTime: 1000 * 60 * 5,
  });
};

// Support Tickets Hook
export const useSupportTickets = (filter = {}) => {
  return useQuery({
    queryKey: saasKeys.tickets(filter),
    queryFn: () => saasService.getTickets(filter),
    staleTime: 1000 * 60 * 2,
  });
};

// Audit Logs Hook
export const useAuditLogs = (search = "") => {
  return useQuery({
    queryKey: saasKeys.auditLogs(search),
    queryFn: () => saasService.getAuditLogs(search),
    staleTime: 1000 * 60 * 2,
  });
};

// Mutations
export const useApproveGymMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saasService.approveGym,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: saasKeys.all });
    },
  });
};

export const useSuspendGymMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saasService.suspendGym,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: saasKeys.all });
    },
  });
};
