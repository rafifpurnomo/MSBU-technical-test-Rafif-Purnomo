CREATE TYPE "analysis_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "application_status" AS ENUM('new', 'shortlisted', 'rejected');--> statement-breakpoint
CREATE TYPE "requirement_type" AS ENUM('must', 'nice');--> statement-breakpoint
CREATE TABLE "analyses" (
	"id" serial PRIMARY KEY,
	"application_id" integer NOT NULL,
	"profile" jsonb,
	"requirements" jsonb,
	"summary" text,
	"score" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id" serial PRIMARY KEY,
	"jobs_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"cv_path" varchar(500) NOT NULL,
	"status" "application_status" DEFAULT 'new'::"application_status" NOT NULL,
	"analysis_status" "analysis_status" DEFAULT 'pending'::"analysis_status" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"jobs_id" serial PRIMARY KEY,
	"id" varchar(100) NOT NULL UNIQUE,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requirements" (
	"id" serial PRIMARY KEY,
	"jobs_id" integer NOT NULL,
	"description" text NOT NULL,
	"type" "requirement_type" NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "analyses_application_id_unique" ON "analyses" ("application_id");--> statement-breakpoint
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_application_id_applications_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_jobs_id_jobs_jobs_id_fkey" FOREIGN KEY ("jobs_id") REFERENCES "jobs"("jobs_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_jobs_id_jobs_jobs_id_fkey" FOREIGN KEY ("jobs_id") REFERENCES "jobs"("jobs_id") ON DELETE CASCADE;