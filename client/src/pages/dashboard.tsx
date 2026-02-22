import { Link } from "wouter";
import { useDashboardStats } from "@/hooks/use-exams";
import { Layout } from "@/components/layout";
import { FileEdit, FileText, ArrowRight, BrainCircuit, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useDashboardStats();

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-48 bg-muted rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-card rounded-2xl border border-border/50" />
            ))}
          </div>
          <div className="h-64 bg-card rounded-2xl border border-border/50 mt-8" />
        </div>
      </Layout>
    );
  }

  if (isError || !stats) {
    return (
      <Layout>
        <div className="p-8 bg-destructive/10 text-destructive rounded-2xl flex flex-col items-center justify-center text-center border border-destructive/20">
          <AlertCircle className="w-12 h-12 mb-4" />
          <h2 className="text-xl font-semibold">Failed to load dashboard</h2>
          <p className="mt-2 text-sm opacity-80">Please ensure the backend API is running and connected.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Overview</h1>
          <p className="text-muted-foreground mt-2 text-lg">Manage your exam blueprints and generated papers.</p>
        </div>
        <Link 
          href="/exams/new" 
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <PlusCircle className="w-5 h-5" />
          Create New Exam
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <StatCard 
          title="Total Exams Blueprints" 
          value={stats.totalExams} 
          icon={FileEdit} 
          trend="Blueprints defined"
          color="bg-blue-500/10 text-blue-600"
        />
        <StatCard 
          title="Generated Papers" 
          value={stats.totalPapers} 
          icon={FileText} 
          trend="Ready to print"
          color="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard 
          title="AI Tokens Saved" 
          value="~14k" 
          icon={BrainCircuit} 
          trend="Estimated efficiency"
          color="bg-purple-500/10 text-purple-600"
        />
      </div>

      {/* Recent Exams */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Recent Exams</h2>
        </div>
        
        {stats.recentExams.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-3xl border border-dashed border-border shadow-sm">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <FileEdit className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">No exams created yet</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              Get started by creating an exam blueprint defining your modules and mark distribution.
            </p>
            <Link 
              href="/exams/new" 
              className="inline-block mt-6 px-6 py-2.5 rounded-lg font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              Create First Exam
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stats.recentExams.map((exam) => (
              <Link key={exam.id} href={`/exams/${exam.id}`}>
                <div className="group bg-card p-6 rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                        {exam.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Created {format(new Date(exam.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-4">
                    <span className="inline-flex items-center rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                      {exam.totalMarks} Marks
                    </span>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <span title="MCQ">{exam.mcqPercentage}% M</span>
                      <span title="Short">{exam.shortPercentage}% S</span>
                      <span title="Long">{exam.longPercentage}% L</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, trend, color }: any) {
  return (
    <div className="bg-card p-6 rounded-2xl border border-border/50 shadow-sm relative overflow-hidden">
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-4xl font-bold text-foreground mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-border/40 relative z-10">
        <p className="text-sm text-muted-foreground">{trend}</p>
      </div>
      {/* Decorative background gradient */}
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gradient-to-br from-transparent to-black/5 dark:to-white/5 rounded-full blur-2xl pointer-events-none" />
    </div>
  );
}

// Icon for the button
function PlusCircle({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>
    </svg>
  );
}
