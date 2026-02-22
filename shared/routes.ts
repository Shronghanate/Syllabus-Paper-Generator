import { z } from 'zod';
import { insertExamSchema, insertModuleSchema, exams, modules, generatedPapers } from './schema';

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
  exams: {
    list: {
      method: 'GET' as const,
      path: '/api/exams' as const,
      responses: {
        200: z.array(z.custom<typeof exams.$inferSelect & { modules: typeof modules.$inferSelect[] }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/exams/:id' as const,
      responses: {
        200: z.custom<typeof exams.$inferSelect & { modules: typeof modules.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/exams' as const,
      input: insertExamSchema.extend({
        modules: z.array(insertModuleSchema.omit({ examId: true })).min(1),
      }),
      responses: {
        201: z.custom<typeof exams.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  papers: {
    list: {
      method: 'GET' as const,
      path: '/api/papers' as const,
      responses: {
        200: z.array(z.custom<typeof generatedPapers.$inferSelect & { exam: typeof exams.$inferSelect }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/papers/:id' as const,
      responses: {
        200: z.custom<typeof generatedPapers.$inferSelect & { exam: typeof exams.$inferSelect }>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/exams/:id/generate' as const,
      responses: {
        200: z.custom<typeof generatedPapers.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    }
  },
  dashboard: {
    get: {
      method: 'GET' as const,
      path: '/api/dashboard/stats' as const,
      responses: {
        200: z.object({
          totalExams: z.number(),
          totalPapers: z.number(),
          recentExams: z.array(z.custom<typeof exams.$inferSelect>()),
        }),
      }
    }
  }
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

export type ExamWithModules = typeof exams.$inferSelect & { modules: typeof modules.$inferSelect[] };
export type PaperWithExam = typeof generatedPapers.$inferSelect & { exam: typeof exams.$inferSelect };
