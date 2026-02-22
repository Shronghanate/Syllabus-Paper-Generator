import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.dashboard.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.exams.list.path, async (req, res) => {
    const list = await storage.getExams();
    res.json(list);
  });

  app.get(api.exams.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const exam = await storage.getExam(id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });
    res.json(exam);
  });

  app.post(api.exams.create.path, async (req, res) => {
    try {
      const data = api.exams.create.input.parse(req.body);
      const exam = await storage.createExam(data);
      res.status(201).json(exam);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.get(api.papers.list.path, async (req, res) => {
    const list = await storage.getPapers();
    res.json(list);
  });

  app.get(api.papers.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const paper = await storage.getPaper(id);
    if (!paper) return res.status(404).json({ message: "Paper not found" });
    res.json(paper);
  });

  app.post(api.papers.generate.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const exam = await storage.getExam(id);
      if (!exam) return res.status(404).json({ message: "Exam not found" });

      const prompt = `
Generate a question paper for an exam titled "${exam.title}"
Total Marks: ${exam.totalMarks}
Structure requirements:
- Multiple Choice Questions (MCQs): ${exam.mcqPercentage}% of total marks (${Math.round(exam.totalMarks * exam.mcqPercentage / 100)} marks)
- Short Questions: ${exam.shortPercentage}% of total marks (${Math.round(exam.totalMarks * exam.shortPercentage / 100)} marks)
- Long Questions: ${exam.longPercentage}% of total marks (${Math.round(exam.totalMarks * exam.longPercentage / 100)} marks)

The exam covers the following modules:
${exam.modules.map(m => `- ${m.name} (Weightage: ${m.weightage}%, Marks: ${Math.round(exam.totalMarks * m.weightage / 100)})\nSyllabus: ${m.content}`).join('\n')}

Distribute the questions accurately among the modules according to their weightage. Ensure there are no duplicate questions.

Return a JSON object with this exact structure:
{
  "sections": [
    {
      "title": "Module or Section Title",
      "instructions": "Specific instructions for this section",
      "questions": [
        {
          "text": "The question text",
          "marks": 5,
          "options": ["A", "B", "C", "D"] // Only for MCQs
        }
      ]
    }
  ]
}
`;

      const aiRes = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const paperContent = JSON.parse(aiRes.choices[0]?.message?.content || '{"sections":[]}');

      const paper = await storage.createGeneratedPaper({
        examId: exam.id,
        content: paperContent
      });

      res.status(200).json(paper);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Failed to generate paper" });
    }
  });

  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const { totalExams } = await storage.getStats();
  if (totalExams === 0) {
    await storage.createExam({
      title: "Introduction to Computer Science",
      totalMarks: 100,
      mcqPercentage: 20,
      shortPercentage: 30,
      longPercentage: 50,
      modules: [
        { name: "Programming Basics", content: "Variables, loops, conditionals, functions.", weightage: 40 },
        { name: "Data Structures", content: "Arrays, lists, trees, hash maps.", weightage: 60 }
      ]
    });
  }
}