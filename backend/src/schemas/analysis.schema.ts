import { z } from "zod";

export const requirementAnalysisSchema = z.object({
  requirement: z.string(),
  type: z.enum(["must", "nice"]),
  verdict: z.enum(["match", "partial", "no_match"]),
  evidence: z.string(),
  reason: z.string(),
});

export const analysisResultSchema = z.object({
  profile: z.object({
    name: z.string(),
    email: z.string(),
    experience: z.string(),
    skills: z.array(z.string()),
    education: z.string(),
  }),
  summary: z.string(),
  score: z.number().int().min(0).max(100),
  requirements: z.array(requirementAnalysisSchema),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;
