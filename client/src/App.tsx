import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "./pages/dashboard";
import CreateExam from "./pages/create-exam";
import ExamDetails from "./pages/exam-details";
import PaperList from "./pages/paper-list";
import PaperView from "./pages/paper-view";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/exams/new" component={CreateExam} />
      <Route path="/exams/:id" component={ExamDetails} />
      <Route path="/papers" component={PaperList} />
      <Route path="/papers/:id" component={PaperView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
