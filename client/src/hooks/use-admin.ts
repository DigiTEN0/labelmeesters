import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { Request, BusinessRequest } from "@shared/schema";
import { useAuth } from "./use-auth";

export function useAdminRequests() {
  const { data: user } = useAuth();
  
  return useQuery({
    queryKey: ["admin", "requests"],
    queryFn: async () => {
      const res = await fetch(api.admin.requests.path);
      if (!res.ok) {
        if (res.status === 401) throw new Error("Not authenticated");
        throw new Error("Failed to fetch requests");
      }
      return res.json() as Promise<Request[]>;
    },
    enabled: !!user,
  });
}

export function useAdminBusinessRequests() {
  const { data: user } = useAuth();
  
  return useQuery({
    queryKey: ["admin", "businessRequests"],
    queryFn: async () => {
      const res = await fetch(api.admin.businessRequests.path);
      if (!res.ok) {
        if (res.status === 401) throw new Error("Not authenticated");
        throw new Error("Failed to fetch business requests");
      }
      return res.json() as Promise<BusinessRequest[]>;
    },
    enabled: !!user,
  });
}

export function useUpdateRequestStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/admin/requests/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "requests"] });
    },
  });
}

export function useUpdateBusinessRequestStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/admin/business-requests/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "businessRequests"] });
    },
  });
}
