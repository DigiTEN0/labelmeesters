import { z } from 'zod';
import { insertRequestSchema, requests, insertBusinessRequestSchema, businessRequests } from './schema';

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
  requests: {
    create: {
      method: 'POST' as const,
      path: '/api/requests',
      input: insertRequestSchema,
      responses: {
        201: z.custom<typeof requests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  address: {
    lookup: {
      method: 'GET' as const,
      path: '/api/address-lookup',
      input: z.object({
        postcode: z.string(),
        housenumber: z.string(),
        houseletter: z.string().optional(),
        addition: z.string().optional(),
      }),
      responses: {
        200: z.object({
          street: z.string(),
          number: z.string(),
          postcode: z.string(),
          city: z.string(),
          year: z.number().optional(),
          area: z.number().optional(),
          usage: z.string().optional(),
          type: z.string().optional(),
        }),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
  },
  businessRequests: {
    create: {
      method: 'POST' as const,
      path: '/api/business-requests',
      input: insertBusinessRequestSchema,
      responses: {
        201: z.custom<typeof businessRequests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      responses: {
        200: z.object({ success: z.boolean(), user: z.object({ id: z.number(), email: z.string() }) }),
        401: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.object({ user: z.object({ id: z.number(), email: z.string() }).nullable() }),
      },
    },
  },
  admin: {
    requests: {
      method: 'GET' as const,
      path: '/api/admin/requests',
      responses: {
        200: z.array(z.custom<typeof requests.$inferSelect>()),
        401: errorSchemas.validation,
      },
    },
    businessRequests: {
      method: 'GET' as const,
      path: '/api/admin/business-requests',
      responses: {
        200: z.array(z.custom<typeof businessRequests.$inferSelect>()),
        401: errorSchemas.validation,
      },
    },
    updateRequestStatus: {
      method: 'PATCH' as const,
      path: '/api/admin/requests/:id/status',
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof requests.$inferSelect>(),
        401: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    updateBusinessRequestStatus: {
      method: 'PATCH' as const,
      path: '/api/admin/business-requests/:id/status',
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof businessRequests.$inferSelect>(),
        401: errorSchemas.validation,
        404: errorSchemas.notFound,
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
