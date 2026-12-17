import { z } from "zod";

export const AssessmentSchema = z.object({
  summary: z.string(),
  findings: z.array(
    z.object({
      policyId: z.string(),
      title: z.string(),
      severity: z.enum([
        "low",
        "medium",
        "high",
        "critical",
      ]),
      observation: z.string(),
      evidenceRefs: z.array(z.string()),
      recommendation: z.string(),
    })
  ),
  limitations: z.array(z.string()),
});

export type Assessment = z.infer<
  typeof AssessmentSchema
>;
