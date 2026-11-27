import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { analyses } from "../db/schemas/analyses.js";
import { requirements } from "../db/schemas/requirements.js";
import type { AnalysisResult } from "../schemas/analysis.schema.js";
import { analysisResultSchema } from "../schemas/analysis.schema.js";
import { aiService } from "./ai.service.js";

const calculateScore = (
  analyzedRequirements: AnalysisResult["requirements"],
): number => {
  const mustRequirements = analyzedRequirements.filter(
    (item) => item.type === "must",
  );

  const niceRequirements = analyzedRequirements.filter(
    (item) => item.type === "nice",
  );

  const getAverageScore = (
    items: typeof analyzedRequirements,
    totalWeight: number,
  ): number => {
    if (items.length === 0) return 0;

    const totalPercentage = items.reduce((total, item) => {
      const verdictScore = {
        match: 1,
        partial: 0.5,
        no_match: 0,
      };

      return total + verdictScore[item.verdict];
    }, 0);

    return (totalPercentage / items.length) * totalWeight;
  };

  const mustScore = getAverageScore(mustRequirements, 70);
  const niceScore = getAverageScore(niceRequirements, 30);

  return Math.round(mustScore + niceScore);
};

export const analysisService = {
  analyzeCV: async (jobId: string, cvText: string): Promise<AnalysisResult> => {
    // 1. Get job requirements
    const jobRequirements = await db
      .select()
      .from(requirements)
      .where(eq(requirements.jobId, jobId));

    if (jobRequirements.length === 0) {
      throw new Error("Job requirements not found");
    }

    // 2. Build AI prompt
    const prompt = `
You are an expert recruitment assistant.

Analyze the candidate CV against the job requirements.

RULES:
SCORING GUIDELINES:
- Evaluate the candidate based on the relevance and strength of their qualifications against the job requirements.
- Mandatory requirements must have greater influence on the overall score than nice-to-have requirements.
- Full match indicates strong supporting evidence.
- Partial match indicates incomplete or limited evidence.
- No match indicates no relevant supporting evidence.
- Do not award points based on assumptions.
- A candidate who does not meet important mandatory requirements should receive a lower overall score.
- The score must be an integer between 0 and 100.
- The score must reflect the overall candidate-job fit.

EXPECTED JSON FORMAT:
{
  "profile": {
    "name": "string",
    "email": "string",
    "experience": "string",
    "skills": ["string"],
    "education": "string"
  },
  "summary": "string",
  "score": 0,
  "requirements": [
    {
      "requirement": "string",
      "type": "must",
      "verdict": "match",
      "evidence": "string",
      "reason": "string"
    }
  ]
}

JOB REQUIREMENTS:
${JSON.stringify(
  jobRequirements.map((item) => ({
    requirement: item.description,
    type: item.type,
  })),
  null,
  2,
)}

CANDIDATE CV:
${cvText}
`;

    // 3. Call AI
    const aiResponse = await aiService.analyzeCV(prompt);

    // 4. Parse AI response
    let parsedResponse: unknown;

    try {
      parsedResponse = JSON.parse(aiResponse);
    } catch {
      throw new Error("AI returned invalid JSON");
    }

    // 5. Validate with Zod
    const validation = analysisResultSchema.safeParse(parsedResponse);

    if (!validation.success) {
      console.error("AI validation error:", validation.error.issues);
      throw new Error("AI response does not match expected schema");
    }

    // 6. Validate requirement completeness
    const expectedRequirements = jobRequirements.map(
      (item) => `${item.type}:${item.description}`,
    );

    const analyzedRequirements = validation.data.requirements.map(
      (item) => `${item.type}:${item.requirement}`,
    );

    const hasAllRequirements =
      expectedRequirements.length === analyzedRequirements.length &&
      expectedRequirements.every(
        (item) =>
          analyzedRequirements.filter((result) => result === item).length === 1,
      );

    if (!hasAllRequirements) {
      throw new Error("AI did not evaluate all requirements correctly");
    }

    return validation.data;
  },

  saveAnalysis: async (applicationId: number, result: AnalysisResult) => {
    const [savedAnalysis] = await db
      .insert(analyses)
      .values({
        applicationId,
        profile: result.profile,
        summary: result.summary,
        score: result.score,
        requirements: result.requirements,
      })
      .onConflictDoUpdate({
        target: analyses.applicationId,
        set: {
          profile: result.profile,
          summary: result.summary,
          score: result.score,
          requirements: result.requirements,
          createdAt: new Date(),
        },
      })
      .returning();

    return savedAnalysis;
  },
};
