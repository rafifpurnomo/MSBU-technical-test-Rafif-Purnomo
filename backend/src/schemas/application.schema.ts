import { z } from "zod";

export const updateApplicationStatusSchema = z.object({
  status: z.enum(["new", "shortlisted", "rejected"]),
});

export type UpdateApplicationStatus = z.infer<
  typeof updateApplicationStatusSchema
>;
