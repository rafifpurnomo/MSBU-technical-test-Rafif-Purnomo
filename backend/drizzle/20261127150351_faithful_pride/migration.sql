CREATE TYPE "analysis_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "application_status" AS ENUM('new', 'shortlisted', 'rejected');--> statement-breakpoint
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
	"job_id" varchar(100) NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"cv_path" varchar(500) NOT NULL,
	"status" "application_status" DEFAULT 'new'::"application_status" NOT NULL,
	"analysis_status" "analysis_status" DEFAULT 'pending'::"analysis_status" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_application_id_applications_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_id_jobs_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id");