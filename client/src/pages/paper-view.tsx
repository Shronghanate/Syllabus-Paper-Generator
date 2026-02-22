import { useRoute } from "wouter";
import { usePaper } from "@/hooks/use-exams";
import { Layout } from "@/components/layout";
import { Printer, ArrowLeft, Download } from "lucide-react";
import { Link } from "wouter";

// Defensively type the expected JSON structure
type PaperContent = {
  sections?: Array<{
    title: string;
    instructions?: string;
    questions: Array<{
      text: string;
      marks: number;
      options?: string[]; // for MCQs
    }>;
  }>;
};

export default function PaperView() {
  const [, params] = useRoute("/papers/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: paper, isLoading } = usePaper(id);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <Layout><div className="animate-pulse h-96 bg-card rounded-2xl mx-auto max-w-4xl" /></Layout>;
  }

  if (!paper) {
    return <Layout><div className="text-center p-12">Paper not found.</div></Layout>;
  }

  // Safely parse content, falling back to empty structure if invalid
  let content: PaperContent = { sections: [] };
  try {
    // If backend stored it as object, use directly. If string, parse it.
    content = typeof paper.content === 'string' ? JSON.parse(paper.content) : paper.content;
  } catch (e) {
    console.error("Failed to parse paper content", e);
  }

  return (
    <Layout>
      {/* Top Toolbar - Hidden on Print */}
      <div className="max-w-[850px] mx-auto mb-6 flex items-center justify-between print-hide">
        <Link href={`/exams/${paper.examId}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blueprint
        </Link>
        <button 
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium shadow-md hover:shadow-lg transition-all"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>

      {/* The Actual Paper - styled specifically for print & readability */}
      <div id="printable-paper-container" className="max-w-[850px] mx-auto bg-white text-black shadow-2xl rounded-sm border border-gray-200">
        <div className="p-10 md:p-16 paper-font">
          
          {/* Header */}
          <div className="text-center border-b-2 border-black pb-8 mb-8">
            <h1 className="text-3xl font-bold uppercase tracking-widest mb-2">{paper.exam.title}</h1>
            <p className="text-lg italic text-gray-700">Official Examination Paper</p>
            
            <div className="flex justify-between items-end mt-8 text-sm font-bold">
              <span>Time Allowed: 3 Hours</span>
              <span>Maximum Marks: {paper.exam.totalMarks}</span>
            </div>
          </div>

          {/* General Instructions */}
          <div className="mb-10 avoid-break">
            <h3 className="font-bold underline mb-2">General Instructions:</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Read all questions carefully before answering.</li>
              <li>Write your answers clearly and legibly.</li>
              <li>Marks for each question are indicated against it.</li>
            </ul>
          </div>

          {/* Render Sections */}
          {content.sections && content.sections.length > 0 ? (
            <div className="space-y-12">
              {content.sections.map((section, sIdx) => (
                <div key={sIdx} className="section">
                  <div className="bg-gray-100 p-3 mb-6 border border-gray-300 avoid-break">
                    <h2 className="text-xl font-bold uppercase">{section.title}</h2>
                    {section.instructions && (
                      <p className="text-sm italic mt-1">{section.instructions}</p>
                    )}
                  </div>

                  <div className="space-y-6">
                    {section.questions?.map((q, qIdx) => (
                      <div key={qIdx} className="flex gap-4 avoid-break">
                        <div className="font-bold">Q{qIdx + 1}.</div>
                        <div className="flex-1">
                          <p className="leading-relaxed">{q.text}</p>
                          
                          {/* MCQ Options Rendering */}
                          {q.options && q.options.length > 0 && (
                            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                              {q.options.map((opt, oIdx) => (
                                <div key={oIdx} className="flex gap-2">
                                  <span>({String.fromCharCode(97 + oIdx)})</span>
                                  <span>{opt}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* Space for written answers if needed, optional */}
                          {!q.options && (
                            <div className="mt-8 border-b border-dotted border-gray-300 w-full opacity-30" />
                          )}
                        </div>
                        <div className="font-bold whitespace-nowrap">
                          [{q.marks}]
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 italic">
              Paper content format not recognized or empty.
            </div>
          )}
          
          {/* Footer marker */}
          <div className="mt-24 text-center font-bold text-sm tracking-widest border-t border-gray-300 pt-4 avoid-break">
            --- END OF PAPER ---
          </div>
          
        </div>
      </div>
    </Layout>
  );
}
