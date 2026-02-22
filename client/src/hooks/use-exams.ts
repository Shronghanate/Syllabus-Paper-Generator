import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { CreateExamRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Fetch Dashboard Stats
export function useDashboardStats() {
  return useQuery({
    queryKey: [api.dashboard.get.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.dashboard.get.responses[200].parse(await res.json());
    },
  });
}

// Fetch all exams
export function useExams() {
  return useQuery({
    queryKey: [api.exams.list.path],
    queryFn: async () => {
      const res = await fetch(api.exams.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch exams");
      return api.exams.list.responses[200].parse(await res.json());
    },
  });
}

// Fetch single exam by ID
export function useExam(id: number) {
  return useQuery({
    queryKey: [api.exams.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.exams.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch exam");
      return api.exams.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// Create new exam with modules
export function useCreateExam() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateExamRequest) => {
      // Coerce numeric fields to ensure JSON serialization matches schema
      const coercedData = {
        ...data,
        totalMarks: Number(data.totalMarks),
        mcqPercentage: Number(data.mcqPercentage),
        shortPercentage: Number(data.shortPercentage),
        longPercentage: Number(data.longPercentage),
        modules: data.modules.map(m => ({
          ...m,
          weightage: Number(m.weightage)
        }))
      };

      const res = await fetch(api.exams.create.path, {
        method: api.exams.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coercedData),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.exams.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create exam");
      }
      return api.exams.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.exams.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.get.path] });
      toast({ title: "Success", description: "Exam blueprint created successfully." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

// Generate Paper from Exam
export function useGeneratePaper() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (examId: number) => {
      const url = buildUrl(api.papers.generate.path, { id: examId });
      const res = await fetch(url, {
        method: api.papers.generate.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.papers.generate.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to generate paper");
      }
      return api.papers.generate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.papers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.get.path] });
      toast({ title: "Success", description: "Question paper generated successfully!" });
    },
    onError: (error) => {
      toast({ title: "Generation Failed", description: error.message, variant: "destructive" });
    }
  });
}

// Fetch all generated papers
export function usePapers() {
  return useQuery({
    queryKey: [api.papers.list.path],
    queryFn: async () => {
      const res = await fetch(api.papers.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch papers");
      return api.papers.list.responses[200].parse(await res.json());
    },
  });
}

// Fetch single generated paper
export function usePaper(id: number) {
  return useQuery({
    queryKey: [api.papers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.papers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch paper");
      return api.papers.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}
