import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, RotateCcw, Lightbulb, MessageSquare, CheckCircle, XCircle, 
  Loader2, Copy, Check, Sparkles, Terminal, Zap, Wand2, AlertCircle,
  HelpCircle, Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Problem, testCases } from "@/lib/problems";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface AICodeEditorProps {
  problem: Problem | any;
  onSubmit: (code: string, passed: boolean) => void;
  onRequestHint: () => void;
  onRequestReview: (code: string) => void;
  isAIGenerated?: boolean;
}

interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
}

const EXPLAIN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/explain-error`;
const CHECK_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-code`;

export default function AICodeEditor({ 
  problem, 
  onSubmit, 
  onRequestHint, 
  onRequestReview,
  isAIGenerated = false 
}: AICodeEditorProps) {
  const [code, setCode] = useState(problem.starter_code);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [activeTab, setActiveTab] = useState("code");
  const [copied, setCopied] = useState(false);
  const [showErrorExplainer, setShowErrorExplainer] = useState(false);
  const [errorExplanation, setErrorExplanation] = useState("");
  const [isExplaining, setIsExplaining] = useState(false);
  const [lastError, setLastError] = useState<{ error: string; code: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCode(problem.starter_code);
    setResults([]);
    setActiveTab("code");
    setLastError(null);
  }, [problem.slug || problem.title]);

  const runTests = useCallback(async () => {
    setIsRunning(true);
    setResults([]);
    setActiveTab("results");

    await new Promise(resolve => setTimeout(resolve, 500));

    // Use AI check for AI-generated problems, local execution for static ones
    if (isAIGenerated && problem.test_cases) {
      try {
        const resp = await fetch(CHECK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            code,
            testCases: problem.test_cases,
            problemTitle: problem.title,
          }),
        });

        if (!resp.ok) throw new Error("Failed to check code");

        const data = await resp.json();
        
        const newResults: TestResult[] = data.results.map((r: any) => ({
          passed: r.passed,
          input: JSON.stringify(r.input),
          expected: JSON.stringify(r.expected),
          actual: r.actual,
          error: r.error,
        }));

        setResults(newResults);
        
        if (data.allPassed) {
          onSubmit(code, true);
        } else if (data.syntaxError || newResults.some(r => r.error)) {
          const errorMsg = data.syntaxError || newResults.find(r => r.error)?.error;
          if (errorMsg) {
            setLastError({ error: errorMsg, code });
          }
        }
      } catch (error) {
        console.error("AI check error:", error);
        // Fallback to local execution
        runLocalTests();
      }
    } else {
      runLocalTests();
    }

    setIsRunning(false);
  }, [code, problem, isAIGenerated, onSubmit]);

  const runLocalTests = () => {
    const problemTests = isAIGenerated ? problem.test_cases : (testCases[problem.slug] || []);
    const newResults: TestResult[] = [];

    for (const test of problemTests) {
      try {
        const functionMatch = code.match(/function\s+(\w+)/);
        const functionName = functionMatch?.[1] || 'solution';
        
        // eslint-disable-next-line no-new-func
        const fn = new Function(`
          ${code}
          return ${functionName};
        `)();

        const input = isAIGenerated ? test.input : test.input;
        const result = fn(...input);
        const passed = JSON.stringify(result) === JSON.stringify(test.expected);

        newResults.push({
          passed,
          input: JSON.stringify(input),
          expected: JSON.stringify(test.expected),
          actual: JSON.stringify(result),
        });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        newResults.push({
          passed: false,
          input: JSON.stringify(test.input),
          expected: JSON.stringify(test.expected),
          actual: 'Error',
          error: errorMsg,
        });
        setLastError({ error: errorMsg, code });
      }
    }

    setResults(newResults);

    const allPassed = newResults.length > 0 && newResults.every(r => r.passed);
    if (allPassed) {
      onSubmit(code, true);
    }
  };

  const handleExplainError = async () => {
    if (!lastError) return;
    
    setShowErrorExplainer(true);
    setIsExplaining(true);
    setErrorExplanation("");

    try {
      const resp = await fetch(EXPLAIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          error: lastError.error,
          code: lastError.code,
          problemTitle: problem.title,
          problemDescription: problem.description,
        }),
      });

      if (!resp.ok || !resp.body) throw new Error("Failed to get explanation");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let content = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              content += delta;
              setErrorExplanation(content);
            }
          } catch {
            // Ignore parse errors
          }
        }
      }
    } catch (error) {
      console.error("Error explaining:", error);
      setErrorExplanation("Sorry, I couldn't explain the error right now. Please try again!");
    } finally {
      setIsExplaining(false);
    }
  };

  const handleReset = () => {
    setCode(problem.starter_code);
    setResults([]);
    setLastError(null);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allPassed = results.length > 0 && results.every(r => r.passed);
  const someFailed = results.length > 0 && results.some(r => !r.passed);
  const passedCount = results.filter(r => r.passed).length;
  const hasError = results.some(r => r.error);

  return (
    <div className="flex flex-col h-full min-h-[400px] bg-transparent">
      {/* Premium Toolbar */}
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/30 border border-border/30">
            <Terminal className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-xs font-medium text-foreground">JavaScript</span>
          </div>
          {isAIGenerated && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30">
              <Wand2 className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-xs font-medium text-purple-400">AI Generated</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1.5 sm:gap-2">
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopy}
              className="h-8 px-2 sm:px-3 text-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline ml-1.5">{copied ? "Copied!" : "Copy"}</span>
            </Button>
          </motion.div>
          
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleReset}
              className="h-8 px-2 sm:px-3 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1.5">Reset</span>
            </Button>
          </motion.div>
          
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              variant="outline"
              onClick={onRequestHint}
              className="h-8 px-2 sm:px-3 text-xs bg-yellow-500/5 border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1.5">Hint</span>
            </Button>
          </motion.div>
          
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onRequestReview(code)}
              className="h-8 px-2 sm:px-3 text-xs bg-purple-500/5 border-purple-500/30 text-purple-500 hover:bg-purple-500/10"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline ml-1.5">Review</span>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Editor Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <div className="px-3 sm:px-4 border-b border-border/30">
          <TabsList className="w-full justify-start rounded-none border-none bg-transparent p-0 h-auto gap-0">
            <TabsTrigger 
              value="code" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-3 px-4 text-sm font-medium"
            >
              <Terminal className="w-4 h-4 mr-2" />
              Code
            </TabsTrigger>
            <TabsTrigger 
              value="results"
              className={cn(
                "rounded-none border-b-2 border-transparent py-3 px-4 text-sm font-medium",
                allPassed && "data-[state=active]:border-green-500 data-[state=active]:text-green-500",
                someFailed && "data-[state=active]:border-red-500 data-[state=active]:text-red-500"
              )}
            >
              <Zap className="w-4 h-4 mr-2" />
              Results
              {results.length > 0 && (
                <span className={cn(
                  "ml-2 text-xs px-1.5 py-0.5 rounded-full",
                  allPassed ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                )}>
                  {passedCount}/{results.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="code" className="flex-1 mt-0 p-0 overflow-hidden">
          <div className="h-full relative">
            {/* Line Numbers Background Effect */}
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-secondary/20 border-r border-border/30" />
            
            <Textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="h-full w-full resize-none font-mono text-sm bg-transparent border-none rounded-none focus-visible:ring-0 p-4 pl-14 leading-6"
              placeholder="Write your solution here..."
              spellCheck={false}
              style={{ minHeight: '250px' }}
            />
          </div>
        </TabsContent>

        <TabsContent value="results" className="flex-1 mt-0 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-3">
              {results.length === 0 && !isRunning && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center mx-auto mb-4">
                    <Play className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p className="text-muted-foreground font-medium">Run your code to see results</p>
                  <p className="text-sm text-muted-foreground/60 mt-1">Click the button below to test</p>
                </motion.div>
              )}

              {isRunning && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="relative w-16 h-16 mx-auto mb-4">
                    <div className="absolute inset-0 rounded-2xl bg-primary/20 animate-ping" />
                    <div className="relative w-full h-full rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                  </div>
                  <p className="text-muted-foreground font-medium">Running tests...</p>
                </motion.div>
              )}

              <AnimatePresence>
                {results.map((result, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      "p-4 rounded-xl border backdrop-blur-sm",
                      result.passed 
                        ? "bg-gradient-to-r from-green-500/10 to-emerald-500/5 border-green-500/30" 
                        : "bg-gradient-to-r from-red-500/10 to-pink-500/5 border-red-500/30"
                    )}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: index * 0.1 + 0.2, type: "spring" }}
                      >
                        {result.passed ? (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                            <XCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </motion.div>
                      <span className={cn(
                        "font-semibold",
                        result.passed ? "text-green-400" : "text-red-400"
                      )}>
                        Test Case {index + 1}: {result.passed ? "Passed" : "Failed"}
                      </span>
                    </div>
                    
                    <div className="space-y-2 font-mono text-xs bg-secondary/20 rounded-lg p-3">
                      <p><span className="text-muted-foreground">Input:</span> <span className="text-foreground">{result.input}</span></p>
                      <p><span className="text-muted-foreground">Expected:</span> <span className="text-green-400">{result.expected}</span></p>
                      <p><span className="text-muted-foreground">Output:</span> <span className={result.passed ? "text-green-400" : "text-red-400"}>{result.actual}</span></p>
                      {result.error && (
                        <p className="text-red-400 mt-2 p-2 bg-red-500/10 rounded"><span className="text-muted-foreground">Error:</span> {result.error}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Error Explainer Button */}
              {hasError && lastError && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4"
                >
                  <Button
                    variant="outline"
                    onClick={handleExplainError}
                    className="w-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500/50"
                  >
                    <HelpCircle className="w-4 h-4 mr-2 text-purple-400" />
                    <span className="text-purple-400">What's wrong? Let AI explain!</span>
                  </Button>
                </motion.div>
              )}

              {allPassed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="p-6 rounded-2xl bg-gradient-to-r from-green-500/20 via-emerald-500/15 to-teal-500/10 border border-green-500/30 text-center relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.1)_0%,transparent_70%)]" />
                  <motion.div 
                    className="text-5xl mb-3"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5, repeat: 2 }}
                  >
                    🎉
                  </motion.div>
                  <h3 className="text-xl font-bold text-green-400 mb-1">All Tests Passed!</h3>
                  <p className="text-sm text-muted-foreground">Amazing work! You've solved this problem. 🚀</p>
                  
                  <div className="flex justify-center gap-2 mt-4">
                    <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
                    <Sparkles className="w-4 h-4 text-green-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                    <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
                  </div>
                </motion.div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      {/* Premium Run Button */}
      <div className="p-3 sm:p-4 border-t border-border/30">
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
          <Button
            onClick={runTests}
            disabled={isRunning}
            className={cn(
              "w-full h-12 font-semibold text-base shadow-lg transition-all duration-300",
              isRunning 
                ? "bg-secondary text-muted-foreground"
                : "bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:from-primary/90 hover:via-purple-500/90 hover:to-pink-500/90 text-white shadow-primary/25"
            )}
          >
            {isRunning ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Running Tests...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Run Tests
              </>
            )}
          </Button>
        </motion.div>
      </div>

      {/* Error Explainer Dialog */}
      <Dialog open={showErrorExplainer} onOpenChange={setShowErrorExplainer}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-400" />
              AI Error Explainer
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {isExplaining && !errorExplanation && (
              <div className="flex items-center gap-3 py-8">
                <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                <span className="text-muted-foreground">Let me explain what went wrong...</span>
              </div>
            )}
            {errorExplanation && (
              <div className="prose prose-sm prose-invert max-w-none">
                <ReactMarkdown>{errorExplanation}</ReactMarkdown>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
