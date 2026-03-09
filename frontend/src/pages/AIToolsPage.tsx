import { useState } from 'react';
import { Brain, FileText, Target, Shield, MessageSquare } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { aiApi2 } from '../services/api';

type ActiveTool = 'parse' | 'match' | 'fluff' | 'screening' | null;

export default function AIToolsPage() {
  const [activeTool, setActiveTool] = useState<ActiveTool>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<Record<string, any> | null>(null);

  const tools = [
    { key: 'parse' as const, name: 'Resume Parser', icon: FileText, desc: 'Extract structured data from resume text using AI' },
    { key: 'match' as const, name: 'Job Matcher', icon: Target, desc: 'Match candidate resume against job description' },
    { key: 'fluff' as const, name: 'Fluff Detector', icon: Shield, desc: 'Detect suspicious patterns and keyword stuffing' },
    { key: 'screening' as const, name: 'Screening Kit', icon: MessageSquare, desc: 'Generate interview questions from resume' },
  ];

  const handleProcess = async () => {
    if (!resumeText.trim()) return;
    setIsProcessing(true);
    setResult(null);
    try {
      let response;
      switch (activeTool) {
        case 'parse':
          response = await aiApi2.parseResume(resumeText);
          break;
        case 'match':
          response = await aiApi2.matchJob(resumeText, jobDescription, []);
          break;
        case 'fluff':
          response = await aiApi2.detectFluff(resumeText);
          break;
        case 'screening':
          response = await aiApi2.generateScreeningKit(resumeText, jobDescription);
          break;
      }
      if (response) setResult(response.data);
    } catch {
      setResult({ error: 'Failed to process. Make sure the AI service is running.' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <Header title="AI Tools" />
      <div className="p-6">
        {/* Tool Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <button
              key={tool.key}
              onClick={() => { setActiveTool(tool.key); setResult(null); }}
              className={`rounded-xl border-2 p-5 text-left transition-all ${
                activeTool === tool.key
                  ? 'border-primary-500 bg-primary-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <tool.icon className={`h-8 w-8 ${activeTool === tool.key ? 'text-primary-600' : 'text-gray-400'}`} />
              <h3 className="mt-3 font-semibold text-gray-900">{tool.name}</h3>
              <p className="mt-1 text-xs text-gray-500">{tool.desc}</p>
            </button>
          ))}
        </div>

        {/* Input Area */}
        {activeTool && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Resume Text *</label>
                <textarea
                  rows={12}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste resume text here..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              {(activeTool === 'match' || activeTool === 'screening') && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Job Description</label>
                  <textarea
                    rows={6}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job description here..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              )}

              <Button onClick={handleProcess} isLoading={isProcessing} disabled={!resumeText.trim()}>
                <Brain className="mr-2 h-4 w-4" />
                Analyze with AI
              </Button>
            </div>

            {/* Results */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="mb-4 font-semibold text-gray-900">Results</h3>
              {isProcessing && (
                <div className="flex h-48 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
                </div>
              )}
              {result && !isProcessing && (
                <div className="space-y-3">
                  {/* Match score display */}
                  {typeof result.compatibility_score === 'number' && (
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">Compatibility Score</p>
                      <p className="text-3xl font-bold text-primary-600">{result.compatibility_score}%</p>
                      <p className="mt-1 text-sm text-gray-600">{String(result.recommendation || '').replace(/_/g, ' ')}</p>
                    </div>
                  )}

                  {/* Risk score for fluff */}
                  {typeof result.risk_score === 'number' && (
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">Risk Score</p>
                      <p className={`text-3xl font-bold ${(result.risk_score as number) >= 60 ? 'text-red-600' : (result.risk_score as number) >= 30 ? 'text-amber-600' : 'text-green-600'}`}>
                        {result.risk_score}/100
                      </p>
                      <p className="mt-1 text-sm text-gray-600">{String(result.summary || '')}</p>
                    </div>
                  )}

                  {/* Parsed data */}
                  {result.parsed_data && (
                    <div className="space-y-2">
                      {Object.entries(result.parsed_data as Record<string, any>).map(([key, value]) => (
                        <div key={key} className="flex gap-2 text-sm">
                          <span className="font-medium text-gray-700 min-w-[120px]">{key}:</span>
                          <span className="text-gray-600">
                            {Array.isArray(value) ? (
                              <span className="flex flex-wrap gap-1">
                                {(value as string[]).map((v, i) => <Badge key={i} variant="info">{String(v)}</Badge>)}
                              </span>
                            ) : String(value || '-')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Screening questions */}
                  {Array.isArray(result.questions) && (
                    <div className="space-y-3">
                      {(result.questions as Array<{ question: string; ideal_answer: string; category: string; difficulty: string }>).map((q, idx) => (
                        <div key={idx} className="rounded-lg border border-gray-100 p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="info">{q.category}</Badge>
                            <Badge variant={q.difficulty === 'hard' ? 'danger' : q.difficulty === 'medium' ? 'warning' : 'success'}>
                              {q.difficulty}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-gray-900">{q.question}</p>
                          <p className="mt-1 text-xs text-gray-500">Ideal: {q.ideal_answer}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Flags */}
                  {Array.isArray(result.flags) && (result.flags as Array<{ type: string; description: string; severity: string }>).length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">Flags</h4>
                      {(result.flags as Array<{ type: string; description: string; severity: string }>).map((flag, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <Badge variant={flag.severity === 'high' ? 'danger' : flag.severity === 'medium' ? 'warning' : 'default'}>
                            {flag.severity}
                          </Badge>
                          <span className="text-gray-600">{flag.description}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Raw JSON fallback */}
                  {result.error && <p className="text-sm text-red-600">{String(result.error)}</p>}
                </div>
              )}
              {!result && !isProcessing && (
                <p className="text-sm text-gray-400">Results will appear here after analysis</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
