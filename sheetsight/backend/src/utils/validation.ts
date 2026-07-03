import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const projectSchema = z.object({
  name: z.string().min(1),
});

export const dashboardSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1),
});

export const chartSchema = z.object({
  dashboardId: z.string(),
  datasetId: z.string(),
  title: z.string().min(1),
  chartType: z.enum(['BAR', 'LINE', 'PIE', 'SCATTER', 'AREA', 'HEATMAP', 'TABLE']),
  xField: z.string(),
  yField: z.string(),
  colorField: z.string().optional(),
  options: z.record(z.any()).optional(),
  position: z.object({
    x: z.number(),
    y: z.number(),
    w: z.number(),
    h: z.number(),
  }).optional(),
});

export const filterSchema = z.object({
  dashboardId: z.string(),
  datasetId: z.string(),
  field: z.string(),
  type: z.enum(['categorical', 'numeric', 'date']),
  value: z.any().optional(),
});

export const scheduleSchema = z.object({
  dashboardId: z.string(),
  cron: z.string(),
  enabled: z.boolean().optional(),
});
