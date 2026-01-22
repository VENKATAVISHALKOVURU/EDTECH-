import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertEvent } from "@shared/schema";

export function useEvents(filters?: { status?: string; type?: string }) {
  const queryKey = filters 
    ? [api.events.list.path, filters] 
    : [api.events.list.path];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = filters 
        ? `${api.events.list.path}?${new URLSearchParams(filters as Record<string, string>)}` 
        : api.events.list.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch events");
      return api.events.list.responses[200].parse(await res.json());
    },
  });
}

export function useEvent(id: number) {
  return useQuery({
    queryKey: [api.events.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.events.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch event");
      return api.events.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertEvent) => {
      const res = await fetch(api.events.create.path, {
        method: api.events.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create event");
      return api.events.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.events.list.path] }),
  });
}

export function useGenerateQr() {
  return useMutation({
    mutationFn: async (eventId: number) => {
      const url = buildUrl(api.events.generateQr.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.generateQr.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate QR");
      return api.events.generateQr.responses[200].parse(await res.json());
    },
  });
}

export function useApproveEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: number) => {
      const url = buildUrl(api.events.approve.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.approve.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to approve event");
      return api.events.approve.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.events.list.path] }),
  });
}
