import { eq } from "drizzle-orm";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { PDFParse } from "pdf-parse";
import { createHash } from "node:crypto";
import { db } from "../db/index.js";
import { jobs } from "../db/schemas/jobs.js";
import { applications } from "../db/schemas/applications.js";
import { analysisService } from "./analysis.service.js";
import { analyses } from "../db/schemas/analyses.js";
import { readFile } from "node:fs/promises";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const applicationService = {
  getAllApplications: async () => {
    const result = await db
      .select({
        id: applications.id,
        jobsId: applications.jobsId,
        name: applications.name,
        email: applications.email,
        status: applications.status,
        analysisStatus: applications.analysisStatus,
        createdAt: applications.createdAt,
        appliedJob: {
          jobTitle: jobs.title,
          jobDescription: jobs.description,
        },

        //  AI Analysis
        score: analyses.score,
      })
      .from(applications)
      .leftJoin(jobs, eq(applications.jobsId, jobs.jobsId))
      .leftJoin(analyses, eq(applications.id, analyses.applicationId));

    return result;
  },

  getApplicationById: async (id: number) => {
    const [application] = await db
      .select({
        id: applications.id,
        jobsId: applications.jobsId,
        appliedJob: {
          jobTitle: jobs.title,
          jobDescription: jobs.description,
        },
        name: applications.name,
        email: applications.email,
        status: applications.status,
        analysisStatus: applications.analysisStatus,
        createdAt: applications.createdAt,

        // AI Analysis
        profile: analyses.profile,
        summary: analyses.summary,
        score: analyses.score,
        requirements: analyses.requirements,
      })
      .from(applications)
      .leftJoin(jobs, eq(applications.jobsId, jobs.jobsId))
      .leftJoin(analyses, eq(applications.id, analyses.applicationId))
      .where(eq(applications.id, id))
      .limit(1);

    return application;
  },

  getApplicationsByEmail: async (email: string) => {
    const result = await db
      .select({
        id: applications.id,
        jobsId: applications.jobsId,
        jobTitle: jobs.title,
        name: applications.name,
        email: applications.email,
        status: applications.status,
        analysisStatus: applications.analysisStatus,
        createdAt: applications.createdAt,

        // AI Analysis
        score: analyses.score,
      })

      .from(applications)
      .leftJoin(jobs, eq(applications.jobsId, jobs.jobsId))
      .leftJoin(analyses, eq(applications.id, analyses.applicationId))
      .where(eq(applications.email, email));

    return result;
  },

  createApplication: async (data: {
    jobsId: number;
    name: string;
    email: string;
    cv: File;
  }) => {
    const { jobsId, name, email, cv } = data;

    if (
      !Number.isInteger(jobsId) ||
      jobsId <= 0 ||
      !name.trim() ||
      !email.trim()
    ) {
      throw new Error("Valid jobsId, name, and email are required");
    }

    if (cv.size === 0 || cv.size > MAX_FILE_SIZE) {
      throw new Error("CV must be between 1 byte and 5 MB");
    }

    const [job] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.jobsId, jobsId))
      .limit(1);

    if (!job) {
      throw new Error("Job not found");
    }

    const buffer = Buffer.from(await cv.arrayBuffer());

    if (buffer.subarray(0, 5).toString() !== "%PDF-") {
      throw new Error("Uploaded file is not a valid PDF");
    }

    let extractedText: string;

    const parser = new PDFParse({
      data: buffer,
    });

    try {
      const parsedPdf = await parser.getText();

      extractedText = parsedPdf.text.trim();

      console.log("PDF parsed successfully:", {
        textLength: extractedText.length,
        pages: parsedPdf.total,
      });
    } catch (error) {
      console.error("PDF parsing original error:", error);

      throw new Error("Unable to read PDF. Please upload a valid PDF");
    } finally {
      await parser.destroy();
    }

    if (extractedText.length < 20) {
      throw new Error(
        "PDF contains no readable text. Scanned PDFs are not supported",
      );
    }

    const uploadDirectory = join(process.cwd(), "uploads");
    const fileName = `${randomUUID()}.pdf`;
    const filePath = join(uploadDirectory, fileName);
    const relativePath = `uploads/${fileName}`;

    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(filePath, buffer);

    let application;

    // 1. Simpan application terlebih dahulu
    try {
      const [createdApplication] = await db
        .insert(applications)
        .values({
          jobsId,
          name: name.trim(),
          email: email.trim(),
          cvPath: relativePath,
        })
        .returning();

      application = createdApplication;
    } catch (error) {
      await unlink(filePath).catch(() => {});
      throw error;
    }

    // 2. Jalankan analisis AI
    try {
      await db
        .update(applications)
        .set({ analysisStatus: "processing" })
        .where(eq(applications.id, application.id));

      const analysisResult = await analysisService.analyzeCV(
        jobsId,
        extractedText,
      );

      // 3. Simpan hasil analisis
      await analysisService.saveAnalysis(application.id, analysisResult);

      // 4. Tandai analisis selesai
      await db
        .update(applications)
        .set({ analysisStatus: "completed" })
        .where(eq(applications.id, application.id));
    } catch (error) {
      console.error("AI analysis failed:", error);

      // Application tetap tersimpan
      await db
        .update(applications)
        .set({ analysisStatus: "failed" })
        .where(eq(applications.id, application.id));
    }

    // 5. Kembalikan informasi aman untuk kandidat
    return {
      id: application.id,
      jobsId: application.jobsId,
      name: application.name,
      email: application.email,
      status: application.status,
      createdAt: application.createdAt,
    };
  },

  updateApplicationStatus: async (
    id: number,
    status: "new" | "shortlisted" | "rejected",
  ) => {
    const [updatedApplication] = await db
      .update(applications)
      .set({ status })
      .where(eq(applications.id, id))
      .returning({
        id: applications.id,
        jobsId: applications.jobsId,
        name: applications.name,
        email: applications.email,
        status: applications.status,
      });

    return updatedApplication;
  },

  getApplicationCV: async (id: number) => {
    const [application] = await db
      .select({
        cvPath: applications.cvPath,
        name: applications.name,
      })
      .from(applications)
      .where(eq(applications.id, id))
      .limit(1);

    if (!application) {
      throw new Error("Application not found");
    }

    const filePath = join(process.cwd(), application.cvPath);

    const file = await readFile(filePath);

    return {
      file,
      fileName: `${application.name.replace(/[^a-zA-Z0-9_-]/g, "_")}_CV.pdf`,
    };
  },
};
