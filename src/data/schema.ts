import { z } from "zod";

export const ExamDocumentSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  required: z.boolean(),
  outputFilename: z.string().min(1),
  type: z.enum(["image", "signature", "pdf"]),
  widthPx: z.number().int().positive().optional(),
  heightPx: z.number().int().positive().optional(),
  aspectRatio: z.number().positive().optional(),
  minKB: z.number().nonnegative(),
  maxKB: z.number().positive(),
  requiresNameDate: z.boolean().optional(),
  notes: z.string().min(1),
});

export const ExamPresetSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  cycle: z.string().min(1),
  authority: z.string().min(1),
  officialSourceUrl: z.string().url(),
  lastVerified: z.string().min(1),
  livePhotoRequired: z.boolean(),
  importantWarnings: z.array(z.string().min(1)),
  documents: z.array(ExamDocumentSchema).min(1),
});

export type ExamDocument = z.infer<typeof ExamDocumentSchema>;
export type ExamPreset = z.infer<typeof ExamPresetSchema>;
