import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout";
import { useCreateExam } from "@/hooks/use-exams";
import { useLocation } from "wouter";
import { Trash2, Plus, AlertCircle, Calculator, FileUp, FileText } from "lucide-react";

// Client-side schema that exactly matches the shape the backend expects
const createExamFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  totalMarks: z.coerce.number().min(10, "Minimum 10 marks"),
  mcqPercentage: z.coerce.number().min(0).max(100),
  shortPercentage: z.coerce.number().min(0).max(100),
  longPercentage: z.coerce.number().min(0).max(100),
  modules: z.array(
    z.object({
      name: z.string().min(2, "Module name required"),
      content: z.string().min(10, "Syllabus content required"),
      weightage: z.coerce.number().min(1, "Weightage must be > 0").max(100),
      fileName: z.string().optional(),
    })
  ).min(1, "At least one module is required")
}).superRefine((data, ctx) => {
  // Validate Question Type Percentages
  const totalQPercentage = data.mcqPercentage + data.shortPercentage + data.longPercentage;
  if (totalQPercentage !== 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Question percentages must sum to 100% (Currently: ${totalQPercentage}%)`,
      path: ["mcqPercentage"], // Attach error to a field so it's visible
    });
  }

  // Validate Module Weightages
  const totalWeightage = data.modules.reduce((sum, mod) => sum + mod.weightage, 0);
  if (totalWeightage !== 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Module weightages must sum to 100% (Currently: ${totalWeightage}%)`,
      path: ["modules"], 
    });
  }
});

type FormValues = z.infer<typeof createExamFormSchema>;

export default function CreateExam() {
  const [, navigate] = useLocation();
  const createMutation = useCreateExam();

  const { register, control, handleSubmit, watch, formState: { errors }, setValue } = useForm<FormValues>({
    resolver: zodResolver(createExamFormSchema),
    defaultValues: {
      title: "",
      totalMarks: 100,
      mcqPercentage: 20,
      shortPercentage: 40,
      longPercentage: 40,
      modules: [{ name: "", content: "", weightage: 100, fileName: "" }]
    },
    mode: "onChange"
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "modules"
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(data, {
      onSuccess: () => navigate("/")
    });
  };

  const watchModules = watch("modules");
  const currentWeightageSum = watchModules.reduce((sum, m) => sum + (Number(m.weightage) || 0), 0);
  const mPer = Number(watch("mcqPercentage")) || 0;
  const sPer = Number(watch("shortPercentage")) || 0;
  const lPer = Number(watch("longPercentage")) || 0;
  const currentQSum = mPer + sPer + lPer;

  const handleFileUpload = async (index: number, file: File) => {
    const text = await file.text();
    setValue(`modules.${index}.content`, text);
    setValue(`modules.${index}.fileName`, file.name);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Create Exam Blueprint</h1>
          <p className="text-muted-foreground mt-2">Define the structure, marks distribution, and syllabus modules.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* General Info Card */}
          <div className="bg-card p-6 md:p-8 rounded-2xl border border-border/60 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <FileEdit className="w-5 h-5 text-primary" /> General Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Exam Title</label>
                <input 
                  {...register("title")}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="e.g. Mid-Term Computer Science 101"
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Total Marks</label>
                <input 
                  type="number"
                  {...register("totalMarks")}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                {errors.totalMarks && <p className="text-sm text-destructive">{errors.totalMarks.message}</p>}
              </div>
            </div>
          </div>

          {/* Question Distribution */}
          <div className="bg-card p-6 md:p-8 rounded-2xl border border-border/60 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" /> Question Distribution
              </h2>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${currentQSum === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-destructive/10 text-destructive'}`}>
                Total: {currentQSum}%
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">MCQ (%)</label>
                <div className="relative">
                  <input type="number" {...register("mcqPercentage")} className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-8" />
                  <span className="absolute right-4 top-3.5 text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Short Questions (%)</label>
                <div className="relative">
                  <input type="number" {...register("shortPercentage")} className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-8" />
                  <span className="absolute right-4 top-3.5 text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Long Questions (%)</label>
                <div className="relative">
                  <input type="number" {...register("longPercentage")} className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-8" />
                  <span className="absolute right-4 top-3.5 text-muted-foreground">%</span>
                </div>
              </div>
            </div>
            {errors.mcqPercentage && <p className="text-sm text-destructive mt-3">{errors.mcqPercentage.message}</p>}
          </div>

          {/* Modules Section */}
          <div className="bg-card p-6 md:p-8 rounded-2xl border border-border/60 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Syllabus Modules
              </h2>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${currentWeightageSum === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-destructive/10 text-destructive'}`}>
                Weightage: {currentWeightageSum}%
              </span>
            </div>

            {errors.modules && typeof errors.modules.message === 'string' && (
              <div className="mb-6 p-4 bg-destructive/10 text-destructive rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm font-medium">{errors.modules.message}</p>
              </div>
            )}

            <div className="space-y-6">
              {fields.map((field, index) => (
                <div key={field.id} className="p-5 border border-border rounded-xl bg-background relative group">
                  {fields.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => remove(index)}
                      className="absolute -top-3 -right-3 bg-destructive text-destructive-foreground p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2 md:col-span-3">
                      <label className="text-sm font-medium text-muted-foreground">Module Name</label>
                      <input 
                        {...register(`modules.${index}.name`)} 
                        className="w-full px-4 py-2.5 rounded-lg border border-input focus:border-primary focus:ring-1 focus:ring-primary/20"
                        placeholder="e.g. Data Structures"
                      />
                      {errors.modules?.[index]?.name && <p className="text-xs text-destructive">{errors.modules[index]?.name?.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Weightage (%)</label>
                      <input 
                        type="number"
                        {...register(`modules.${index}.weightage`)} 
                        className="w-full px-4 py-2.5 rounded-lg border border-input focus:border-primary focus:ring-1 focus:ring-primary/20"
                      />
                      {errors.modules?.[index]?.weightage && <p className="text-xs text-destructive">{errors.modules[index]?.weightage?.message}</p>}
                    </div>
                    <div className="space-y-2 md:col-span-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-muted-foreground">Syllabus Content (Topics covered)</label>
                        <div className="flex items-center gap-2">
                          {watchModules[index]?.fileName && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1">
                              <FileText className="w-3 h-3" /> {watchModules[index].fileName}
                            </span>
                          )}
                          <label className="cursor-pointer bg-secondary hover:bg-secondary/80 text-secondary-foreground text-xs px-2 py-1 rounded flex items-center gap-1 transition-colors">
                            <FileUp className="w-3 h-3" /> Upload File
                            <input
                              type="file"
                              className="hidden"
                              accept=".txt,.md,.json"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload(index, file);
                              }}
                            />
                          </label>
                        </div>
                      </div>
                      <textarea 
                        {...register(`modules.${index}.content`)} 
                        rows={3}
                        className="w-full px-4 py-3 rounded-lg border border-input focus:border-primary focus:ring-1 focus:ring-primary/20 resize-none"
                        placeholder="Arrays, Linked Lists, Trees, Graphs..."
                      />
                      {errors.modules?.[index]?.content && <p className="text-xs text-destructive">{errors.modules[index]?.content?.message}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button 
              type="button"
              onClick={() => append({ name: "", content: "", weightage: 0 })}
              className="mt-6 flex items-center gap-2 text-primary font-medium hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" /> Add Another Module
            </button>
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit"
              disabled={createMutation.isPending}
              className="px-8 py-3.5 rounded-xl font-bold bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none transition-all"
            >
              {createMutation.isPending ? "Creating..." : "Save Exam Blueprint"}
            </button>
          </div>

        </form>
      </div>
    </Layout>
  );
}

function FileEdit({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 13.5V4a2 2 0 0 1 2-2h8.5L20 7.5V20a2 2 0 0 1-2 2h-5.5"/><polyline points="14 2 14 8 20 8"/><path d="M10.42 12.61a2.1 2.1 0 1 1 2.97 2.97L7.95 21 4 22l.99-3.95 5.43-5.44Z"/></svg>;
}
function BookOpen({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
}
