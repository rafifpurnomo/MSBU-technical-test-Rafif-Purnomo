CREATE TYPE "requirement_type" AS ENUM('must', 'nice');--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" varchar(100) PRIMARY KEY,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requirements" (
	"id" serial PRIMARY KEY,
	"job_id" varchar(100) NOT NULL,
	"description" text NOT NULL,
	"type" "requirement_type" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "requirements" ADD CONSTRAINT "requirements_job_id_jobs_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE;