import { db } from "./db";
import { exams, modules, generatedPapers } from "@shared/schema";
import type { CreateExamRequest, Exam, Module, GeneratedPaper, InsertGeneratedPaper } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getStats(): Promise<{ totalExams: number, totalPapers: number, recentExams: Exam[] }>;
  getExams(): Promise<(Exam & { modules: Module[] })[]>;
  getExam(id: number): Promise<(Exam & { modules: Module[] }) | undefined>;
  createExam(examData: CreateExamRequest): Promise<Exam>;

  getPapers(): Promise<(GeneratedPaper & { exam: Exam })[]>;
  getPaper(id: number): Promise<(GeneratedPaper & { exam: Exam }) | undefined>;
  createGeneratedPaper(paper: InsertGeneratedPaper): Promise<GeneratedPaper>;
}

export class DatabaseStorage implements IStorage {
  async getStats() {
    const allExams = await db.select().from(exams).orderBy(desc(exams.createdAt));
    const allPapers = await db.select().from(generatedPapers);
    return {
      totalExams: allExams.length,
      totalPapers: allPapers.length,
      recentExams: allExams.slice(0, 5),
    };
  }

  async getExams() {
    const allExams = await db.select().from(exams).orderBy(desc(exams.createdAt));
    const result = [];
    for (const e of allExams) {
      const eModules = await db.select().from(modules).where(eq(modules.examId, e.id));
      result.push({ ...e, modules: eModules });
    }
    return result;
  }

  async getExam(id: number) {
    const [exam] = await db.select().from(exams).where(eq(exams.id, id));
    if (!exam) return undefined;
    const eModules = await db.select().from(modules).where(eq(modules.examId, exam.id));
    return { ...exam, modules: eModules };
  }

  async createExam(examData: CreateExamRequest) {
    const [exam] = await db.insert(exams).values({
      title: examData.title,
      totalMarks: examData.totalMarks,
      mcqPercentage: examData.mcqPercentage,
      shortPercentage: examData.shortPercentage,
      longPercentage: examData.longPercentage,
    }).returning();

    for (const mod of examData.modules) {
      await db.insert(modules).values({
        name: mod.name,
        content: mod.content,
        weightage: mod.weightage,
        fileUrl: mod.fileUrl,
        fileName: mod.fileName,
        examId: exam.id,
      });
    }

    return exam;
  }

  async getPapers() {
    const allPapers = await db.select().from(generatedPapers).orderBy(desc(generatedPapers.createdAt));
    const result = [];
    for (const p of allPapers) {
      const [e] = await db.select().from(exams).where(eq(exams.id, p.examId));
      result.push({ ...p, exam: e });
    }
    return result;
  }

  async getPaper(id: number) {
    const [paper] = await db.select().from(generatedPapers).where(eq(generatedPapers.id, id));
    if (!paper) return undefined;
    const [exam] = await db.select().from(exams).where(eq(exams.id, paper.examId));
    return { ...paper, exam };
  }

  async createGeneratedPaper(paperData: InsertGeneratedPaper) {
    const [paper] = await db.insert(generatedPapers).values(paperData).returning();
    return paper;
  }
}

export const storage = new DatabaseStorage();