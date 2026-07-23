import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  projectName: text("project_name").notNull(),
  projectDescription: text("project_description").notNull(),
  industry: text("industry").notNull(),
  projectType: text("project_type").notNull(),
  expectedUsers: text("expected_users").notNull(),
  teamSize: text("team_size").notNull(),
  budget: text("budget").notNull(),
  timeToMarket: text("time_to_market").notNull(),
  scalabilityRequirement: text("scalability_requirement").notNull(),
  securityRequirement: text("security_requirement").notNull(),
  availabilityRequirement: text("availability_requirement").notNull(),
  realtimeRequirement: text("realtime_requirement").notNull(),
  selectedPattern: text("selected_pattern").notNull(),
  alternativePatterns: text("alternative_patterns").array().notNull().default([]),
  result: jsonb("result").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
