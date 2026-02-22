import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  totalMarks: integer("total_marks").notNull(),
  mcqPercentage: integer("mcq_percentage").notNull(),
  shortPercentage: integer("short_percentage").notNull(),
  longPercentage: integer("long_percentage").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const modules = pgTable("modules", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  name: text("name").notNull(),
  content: text("content").notNull(),
  weightage: integer("weightage").notNull(),
  fileUrl: text("file_url"),
  fileName: text("file_name"),
});

export const generatedPapers = pgTable("generated_papers", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  content: jsonb("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExamSchema = createInsertSchema(exams).omit({ id: true, createdAt: true });
export const insertModuleSchema = createInsertSchema(modules).omit({ id: true });
export const insertGeneratedPaperSchema = createInsertSchema(generatedPapers).omit({ id: true, createdAt: true });

export type Exam = typeof exams.$inferSelect;
export type InsertExam = z.infer<typeof insertExamSchema>;
export type Module = typeof modules.$inferSelect;
export type InsertModule = z.infer<typeof insertModuleSchema>;
export type GeneratedPaper = typeof generatedPapers.$inferSelect;
export type InsertGeneratedPaper = z.infer<typeof insertGeneratedPaperSchema>;

export type CreateExamRequest = InsertExam & {
  modules: Omit<InsertModule, "examId">[];
};

export type GeneratePaperRequest = {
  examId: number;
};
