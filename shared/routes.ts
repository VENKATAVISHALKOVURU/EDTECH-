import { z } from 'zod';
import { insertEventSchema, insertAttendanceSchema, events, attendance } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events',
      input: z.object({
        status: z.string().optional(),
        type: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof events.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/events/:id',
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/events',
      input: insertEventSchema,
      responses: {
        201: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/events/:id',
      input: insertEventSchema.partial(),
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    approve: {
      method: 'PATCH' as const,
      path: '/api/events/:id/approve',
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generateQr: {
      method: 'POST' as const,
      path: '/api/events/:id/qr',
      responses: {
        200: z.object({ qrCode: z.string() }),
      },
    },
  },
  attendance: {
    mark: {
      method: 'POST' as const,
      path: '/api/attendance',
      input: z.object({
        eventId: z.number(),
        qrCode: z.string(),
        lat: z.number(),
        lng: z.number(),
      }),
      responses: {
        200: z.custom<typeof attendance.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/events/:eventId/attendance',
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect>()),
      },
    },
  },
  ai: {
    parseEvent: {
      method: 'POST' as const,
      path: '/api/ai/parse-event',
      input: z.object({
        description: z.string(),
      }),
      responses: {
        200: z.object({
          subject: z.string(),
          topic: z.string(),
          learningOutcome: z.string(),
          title: z.string(),
          description: z.string(),
          type: z.string(),
        }),
      },
    },
    reviewSession: {
      method: 'POST' as const,
      path: '/api/ai/review-session',
      input: z.object({
        eventId: z.number(),
        rating: z.enum(['good', 'average', 'poor']),
      }),
      responses: {
        200: z.object({
          summary: z.string(),
          riskLevel: z.string(),
          improvements: z.string(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
