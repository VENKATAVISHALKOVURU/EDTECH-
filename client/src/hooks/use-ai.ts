import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAiParseEvent() {
  return useMutation({
    mutationFn: async (description: string) => {
      const res = await fetch(api.ai.parseEvent.path, {
        method: api.ai.parseEvent.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to parse event");
      return api.ai.parseEvent.responses[200].parse(await res.json());
    },
  });
}

export function useAiReviewSession() {
  return useMutation({
    mutationFn: async (data: { eventId: number; rating: 'good' | 'average' | 'poor' }) => {
      const res = await fetch(api.ai.reviewSession.path, {
        method: api.ai.reviewSession.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to review session");
      return api.ai.reviewSession.responses[200].parse(await res.json());
    },
  });
}
