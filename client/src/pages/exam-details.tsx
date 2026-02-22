import { useRoute, useLocation } from "wouter";
import { useExam, useGeneratePaper } from "@/hooks/use-exams";
import { Layout } from "@/components/layout";
import { Sparkles, ArrowLeft, BookOpen, Clock, Layers } from "lucide-react";
import { Link } from "wouter";

export default function ExamDetails() {
  const [, params] = useRoute("/exams/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [, navigate] = useLocation();
  
  const { data: exam, isLoading } = useExam(id);
  const generateMutation = useGeneratePaper();

  const handleGenerate = () => {
    generateMutation.mutate(id, {
      onSuccess: (paper) => {
        // Assume API returns the generated paper object with id
        navigate(`/papers/${paper.id}`);
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
          <div className="h-8 w-24 bg-muted rounded" />
          <div className="h-12 w-3/4 bg-card rounded-xl border border-border" />
          <div className="grid grid-cols-3 gap-6">
            <div className="h-24 bg-card rounded-xl border border-border" />
            <div className="h-24 bg-card rounded-xl border border-border" />
            <div className="h-24 bg-card rounded-xl border border-border" />
          </div>
          <div className="h-64 bg-card rounded-xl border border-border" />
        </div>
      </Layout>
    );
  }

  if (!exam) {
    return <Layout><div className="p-8 text-center text-lg">Exam not found</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Link>
        
        <div className="bg-card p-8 rounded-3xl border border-border/60 shadow-sm relative overflow-hidden mb-8">
          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-wide uppercase mb-3">
                Exam Blueprint
              </div>
              <h1 className="text-3xl font-bold text-foreground">{exam.title}</h1>
              <p className="text-muted-foreground mt-2">
                This blueprint dictates how the AI will structure the final question paper.
              </p>
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold bg-primary text-primary-foreground shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {generateMutation.isPending ? (
                <span className="flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-5 h-5 animate-spin" /> Generating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" /> Generate Paper with AI
                </span>
              )}
            </button>
          </div>
          
          <div className="absolute right-0 top-0 w-64 h-64 bg-gradient-to-bl from-primary/5 to-transparent rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <InfoCard icon={Clock} title="Total Marks" value={exam.totalMarks} />
          <InfoCard 
            icon={Layers} 
            title="Question Types" 
            value={`${exam.mcqPercentage}% MCQ • ${exam.shortPercentage}% Short • ${exam.longPercentage}% Long`} 
          />
          <InfoCard icon={BookOpen} title="Modules" value={exam.modules.length} />
        </div>

        <h3 className="text-xl font-bold mb-4">Syllabus Modules</h3>
        <div className="space-y-4">
          {exam.modules.map((module, i) => (
            <div key={module.id} className="bg-background border border-border p-6 rounded-2xl flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-secondary-foreground font-bold text-lg">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="text-lg font-bold text-foreground">{module.name}</h4>
                  <span className="px-3 py-1 bg-primary/5 text-primary text-sm font-semibold rounded-lg">
                    {module.weightage}% Weight
                  </span>
                </div>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{module.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

function InfoCard({ icon: Icon, title, value }: any) {
  return (
    <div className="bg-card p-5 rounded-2xl border border-border flex items-center gap-4 shadow-sm">
      <div className="p-3 bg-secondary rounded-xl text-foreground">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}
