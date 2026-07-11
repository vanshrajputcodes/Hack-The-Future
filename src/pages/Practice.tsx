import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, PanInfo } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Bot, Code2, Sparkles, ChevronDown, FileText, ListTodo, Zap, Wand2, BookOpen, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import ProblemList from "@/components/practice/ProblemList";
import ProblemDescription from "@/components/practice/ProblemDescription";
import CodeEditor from "@/components/practice/CodeEditor";
import AICodeEditor from "@/components/practice/AICodeEditor";
import AITutorPanel from "@/components/practice/AITutorPanel";
import AIQuestionGenerator from "@/components/practice/AIQuestionGenerator";
import UserStats from "@/components/practice/UserStats";
import { fetchProblems, Problem } from "@/lib/problems";
import { useUserProgress } from "@/hooks/useLocalStorage";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import htfLogo from "@/assets/htf-logo.png";

type AITutorType = 'hint' | 'review' | 'explain' | 'chat' | null;
type MobileTab = 'problems' | 'description' | 'code' | 'ai-generator';
type PracticeMode = 'curated' | 'ai-generated';

const TABS: MobileTab[] = ['problems', 'description', 'code'];

const tabConfig = {
  problems: { icon: ListTodo, label: 'Problems', color: 'from-blue-500 to-cyan-500' },
  description: { icon: FileText, label: 'Details', color: 'from-purple-500 to-pink-500' },
  code: { icon: Code2, label: 'Code', color: 'from-green-500 to-emerald-500' },
  'ai-generator': { icon: Wand2, label: 'AI Gen', color: 'from-purple-500 to-pink-500' },
};

interface AIQuestion {
  title: string;
  description: string;
  difficulty: string;
  category: string;
  examples: string;
  constraints_text: string;
  starter_code: string;
  solution: string;
  hints: string[];
  test_cases: { input: any[]; expected: any }[];
}

export default function Practice() {
  const isMobile = useIsMobile();
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [showAITutor, setShowAITutor] = useState(false);
  const [aiTutorType, setAITutorType] = useState<AITutorType>(null);
  const [aiTutorCode, setAITutorCode] = useState("");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showStats, setShowStats] = useState(!isMobile);
  const [mobileTab, setMobileTab] = useState<MobileTab>('problems');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('curated');
  const [aiGeneratedQuestion, setAiGeneratedQuestion] = useState<AIQuestion | null>(null);

  const { progress, markProblemSolved, addSubmission } = useUserProgress();

  const { data: problems = [], isLoading } = useQuery({
    queryKey: ['problems'],
    queryFn: fetchProblems,
  });

  // Swipe navigation
  const x = useMotionValue(0);
  const currentTabIndex = TABS.indexOf(mobileTab);
  
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    const velocity = info.velocity.x;
    const offset = info.offset.x;

    if (offset < -threshold || velocity < -500) {
      // Swipe left - go to next tab
      if (currentTabIndex < TABS.length - 1) {
        const nextTab = TABS[currentTabIndex + 1];
        if (nextTab === 'description' || nextTab === 'code') {
          if (selectedProblem) setMobileTab(nextTab);
        } else {
          setMobileTab(nextTab);
        }
      }
    } else if (offset > threshold || velocity > 500) {
      // Swipe right - go to previous tab
      if (currentTabIndex > 0) {
        setMobileTab(TABS[currentTabIndex - 1]);
      }
    }
  }, [currentTabIndex, selectedProblem]);

  useEffect(() => {
    if (problems.length > 0 && !selectedProblem) {
      setSelectedProblem(problems[0]);
    }
  }, [problems, selectedProblem]);

  useEffect(() => {
    if (isMobile && selectedProblem && mobileTab === 'problems') {
      setMobileTab('description');
    }
  }, [selectedProblem, isMobile, mobileTab]);

  const handleSubmit = useCallback((code: string, passed: boolean) => {
    if (!selectedProblem) return;
    
    addSubmission({
      problemSlug: selectedProblem.slug,
      code,
      status: passed ? 'accepted' : 'wrong',
    });

    if (passed) {
      markProblemSolved(selectedProblem.slug, selectedProblem.difficulty, selectedProblem.category);
    }
  }, [selectedProblem, addSubmission, markProblemSolved]);

  const handleRequestHint = useCallback(() => {
    setAITutorType('hint');
    setShowAITutor(true);
  }, []);

  const handleRequestReview = useCallback((code: string) => {
    setAITutorCode(code);
    setAITutorType('review');
    setShowAITutor(true);
  }, []);

  const handleAIQuestionGenerated = useCallback((question: AIQuestion) => {
    setAiGeneratedQuestion(question);
  }, []);

  const handleStartCodingAI = useCallback(() => {
    if (isMobile) {
      setMobileTab('code');
    }
  }, [isMobile]);

  const handleAISubmit = useCallback((code: string, passed: boolean) => {
    if (!aiGeneratedQuestion) return;
    
    addSubmission({
      problemSlug: `ai-${aiGeneratedQuestion.title.toLowerCase().replace(/\s+/g, '-')}`,
      code,
      status: passed ? 'accepted' : 'wrong',
    });

    if (passed) {
      markProblemSolved(
        `ai-${aiGeneratedQuestion.title.toLowerCase().replace(/\s+/g, '-')}`,
        aiGeneratedQuestion.difficulty as 'easy' | 'medium' | 'hard',
        aiGeneratedQuestion.category
      );
    }
  }, [aiGeneratedQuestion, addSubmission, markProblemSolved]);

  const totalProblems = {
    easy: problems.filter(p => p.difficulty === 'easy').length,
    medium: problems.filter(p => p.difficulty === 'medium').length,
    hard: problems.filter(p => p.difficulty === 'hard').length,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Code2 className="w-8 h-8 text-white" />
            </div>
            <div className="absolute inset-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-500 mx-auto blur-xl opacity-50 animate-pulse" />
          </div>
          <p className="text-muted-foreground font-medium">Loading Code Lab...</p>
        </motion.div>
      </div>
    );
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background relative flex flex-col overflow-hidden">
        <div className="relative z-10 flex flex-col flex-1 overflow-hidden">
          {/* Premium Mobile Header */}
          <motion.header 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-card/60 backdrop-blur-xl sticky top-0 z-20"
          >
            <Link to="/" className="flex items-center gap-2.5">
              <div className="relative">
                <img src={htfLogo} alt="HTF" className="h-8 relative z-10" />
                
              </div>
              <div>
                <span className="font-bold text-foreground text-sm block leading-tight">Code Lab</span>
                <span className="text-[10px] text-muted-foreground">by HTF</span>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <motion.div whileTap={{ scale: 0.95 }}>
                <Link to="/focus">
                  <Button variant="outline" size="sm" className="h-9 px-3 bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/50 group">
                    <Timer className="w-4 h-4 text-emerald-400" />
                    <span className="ml-1.5 text-xs font-medium text-emerald-400">Focus</span>
                  </Button>
                </Link>
              </motion.div>
              <motion.div whileTap={{ scale: 0.95 }}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAITutorType('chat');
                    setShowAITutor(true);
                  }}
                  className="h-9 px-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500/50 group"
                >
                  <Bot className="w-4 h-4 text-purple-400 group-hover:text-purple-300 transition-colors" />
                  <span className="ml-1.5 text-xs font-medium text-purple-400">AI</span>
                </Button>
              </motion.div>
              <motion.div whileTap={{ scale: 0.95 }}>
                <Link to="/">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </motion.header>

          {/* Mode Toggle */}
          <div className="border-b border-border/30 bg-card/40 backdrop-blur-sm px-4 py-2">
            <div className="flex gap-2 p-1 rounded-xl bg-secondary/30">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setPracticeMode('curated')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300",
                  practiceMode === 'curated' 
                    ? "bg-primary text-primary-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Curated</span>
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setPracticeMode('ai-generated')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300",
                  practiceMode === 'ai-generated' 
                    ? "bg-accent text-accent-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>AI Unlimited</span>
              </motion.button>
            </div>
          </div>

          {/* Collapsible Stats */}
          <div className="border-b border-border/30 bg-card/40 backdrop-blur-sm">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowStats(!showStats)}
              className="w-full flex items-center justify-between py-2.5 px-4"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                Your Progress
              </span>
              <motion.div animate={{ rotate: showStats ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            </motion.button>
            <AnimatePresence>
              {showStats && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <UserStats stats={progress.stats} totalProblems={totalProblems} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Premium Tab Navigation - Only for Curated Mode */}
          {practiceMode === 'curated' && (
            <div className="border-b border-border/30 bg-card/40 backdrop-blur-sm px-2 py-2">
              <div className="flex gap-1 p-1 rounded-xl bg-secondary/30">
                {TABS.map((tab) => {
                  const config = tabConfig[tab];
                  const isActive = mobileTab === tab;
                  const isDisabled = (tab === 'description' || tab === 'code') && !selectedProblem;
                  
                  return (
                    <motion.button
                      key={tab}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => !isDisabled && setMobileTab(tab)}
                      disabled={isDisabled}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium transition-all duration-300",
                        isActive 
                          ? "bg-gradient-to-r " + config.color + " text-white shadow-lg" 
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
                        isDisabled && "opacity-40 cursor-not-allowed"
                      )}
                    >
                      <config.icon className="w-3.5 h-3.5" />
                      <span>{config.label}</span>
                    </motion.button>
                  );
                })}
              </div>
              
              {/* Swipe Indicator */}
              <div className="flex justify-center gap-1.5 mt-2">
                {TABS.map((tab) => (
                  <motion.div
                    key={tab}
                    className={cn(
                      "h-1 rounded-full transition-all duration-300",
                      mobileTab === tab ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Content Area */}
          <div className="flex-1 overflow-hidden relative">
            {practiceMode === 'curated' ? (
              <motion.div 
                className="h-full"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                style={{ x }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mobileTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 overflow-auto"
                  >
                    {mobileTab === 'problems' && (
                      <ProblemList
                        problems={problems}
                        selectedProblem={selectedProblem}
                        onSelectProblem={(problem) => {
                          setSelectedProblem(problem);
                          setMobileTab('description');
                        }}
                        solvedProblems={progress.solvedProblems}
                      />
                    )}
                    {mobileTab === 'description' && selectedProblem && (
                      <div className="flex flex-col min-h-full">
                        <div className="flex-1">
                          <ProblemDescription problem={selectedProblem} />
                        </div>
                        <motion.div 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="p-4 border-t border-border/30 bg-card/60 backdrop-blur-xl"
                        >
                          <Button 
                            onClick={() => setMobileTab('code')}
                            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-sm"
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            Start Coding
                          </Button>
                          <p className="text-center text-xs text-muted-foreground mt-2">
                            Swipe left to code →
                          </p>
                        </motion.div>
                      </div>
                    )}
                    {mobileTab === 'code' && selectedProblem && (
                      <CodeEditor
                        problem={selectedProblem}
                        onSubmit={handleSubmit}
                        onRequestHint={handleRequestHint}
                        onRequestReview={handleRequestReview}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : (
              /* AI Generated Mode */
              <div className="h-full flex flex-col">
                {!aiGeneratedQuestion ? (
                  <AIQuestionGenerator
                    onQuestionGenerated={handleAIQuestionGenerated}
                    onStartCoding={handleStartCodingAI}
                  />
                ) : (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* AI Question Tabs */}
                    <div className="border-b border-border/30 bg-card/40 backdrop-blur-sm px-2 py-2">
                      <div className="flex gap-1 p-1 rounded-xl bg-secondary/30">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setMobileTab('description')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium transition-all",
                            mobileTab === 'description' 
                              ? "bg-accent text-accent-foreground shadow-sm" 
                              : "text-muted-foreground"
                          )}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Problem</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setMobileTab('code')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium transition-all",
                            mobileTab === 'code' 
                              ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg" 
                              : "text-muted-foreground"
                          )}
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>Code</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setAiGeneratedQuestion(null)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium text-muted-foreground hover:bg-secondary/50"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>New</span>
                        </motion.button>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-auto">
                      {mobileTab === 'description' ? (
                        <div className="p-4">
                          <div className="mb-4">
                            <h2 className="text-lg font-bold text-foreground mb-2">{aiGeneratedQuestion.title}</h2>
                            <div className="flex gap-2 mb-3">
                              <span className={cn(
                                "px-2 py-1 rounded text-xs font-medium capitalize",
                                aiGeneratedQuestion.difficulty === 'easy' && "bg-green-500/20 text-green-400",
                                aiGeneratedQuestion.difficulty === 'medium' && "bg-yellow-500/20 text-yellow-400",
                                aiGeneratedQuestion.difficulty === 'hard' && "bg-red-500/20 text-red-400"
                              )}>
                                {aiGeneratedQuestion.difficulty}
                              </span>
                              <span className="px-2 py-1 rounded text-xs font-medium bg-secondary text-muted-foreground capitalize">
                                {aiGeneratedQuestion.category.replace('-', ' ')}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-foreground mb-4 whitespace-pre-wrap">{aiGeneratedQuestion.description}</p>
                          <div className="bg-secondary/30 rounded-lg p-3 mb-4">
                            <h3 className="text-sm font-semibold text-foreground mb-2">Examples</h3>
                            <pre className="text-xs font-mono whitespace-pre-wrap">{aiGeneratedQuestion.examples}</pre>
                          </div>
                          {aiGeneratedQuestion.constraints_text && (
                            <div className="bg-secondary/30 rounded-lg p-3">
                              <h3 className="text-sm font-semibold text-foreground mb-2">Constraints</h3>
                              <pre className="text-xs font-mono whitespace-pre-wrap">{aiGeneratedQuestion.constraints_text}</pre>
                            </div>
                          )}
                          <Button 
                            onClick={() => setMobileTab('code')}
                            className="w-full mt-4 h-12 bg-primary text-primary-foreground font-semibold"
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            Start Coding
                          </Button>
                        </div>
                      ) : (
                        <AICodeEditor
                          problem={aiGeneratedQuestion}
                          onSubmit={handleAISubmit}
                          onRequestHint={handleRequestHint}
                          onRequestReview={handleRequestReview}
                          isAIGenerated={true}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* AI Tutor Panel */}
        <AnimatePresence>
          {showAITutor && (
            <AITutorPanel
              problem={practiceMode === 'curated' ? selectedProblem : aiGeneratedQuestion}
              isOpen={showAITutor}
              onClose={() => {
                setShowAITutor(false);
                setAITutorType(null);
              }}
              initialType={aiTutorType || undefined}
              initialCode={aiTutorCode}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Desktop/Tablet Layout
  return (
    <div className="min-h-screen bg-background relative">
      <div className="relative z-10 flex flex-col h-screen">
        {/* Premium Desktop Header */}
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-border/30 bg-card/60 backdrop-blur-xl shrink-0"
        >
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSidebar(!showSidebar)}
              className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-colors"
            >
              <motion.div animate={{ rotate: showSidebar ? 0 : 180 }} transition={{ duration: 0.2 }}>
                <ArrowLeft className="w-5 h-5" />
              </motion.div>
            </motion.button>
            
            <Link to="/" className="flex items-center gap-3">
              <div className="relative">
                <img src={htfLogo} alt="HTF" className="h-9 relative z-10" />
                
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-foreground block leading-tight">Code Lab</span>
                <span className="text-xs text-muted-foreground">AI-Powered Practice</span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link to="/focus">
                <Button variant="outline" size="sm" className="h-9 bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/50">
                  <Timer className="w-4 h-4 mr-2 text-emerald-400" />
                  <span className="hidden sm:inline text-emerald-400">Focus Mode</span>
                </Button>
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStats(!showStats)}
                className="h-9 bg-secondary/30 border-border/50 hover:bg-secondary/50"
              >
                <Sparkles className="w-4 h-4 mr-2 text-primary" />
                <span className="hidden sm:inline">{showStats ? 'Hide' : 'Show'} Stats</span>
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAITutorType('chat');
                  setShowAITutor(true);
                }}
                className="h-9 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500/50"
              >
                <Bot className="w-4 h-4 mr-2 text-purple-400" />
                <span className="hidden sm:inline text-purple-400">AI Tutor</span>
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link to="/">
                <Button variant="ghost" size="sm" className="h-9">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Back</span>
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.header>

        {/* Stats Panel */}
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-border/30 bg-card/40 backdrop-blur-sm shrink-0"
            >
              <UserStats stats={progress.stats} totalProblems={totalProblems} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mode Toggle Bar */}
        <div className="border-b border-border/30 bg-card/40 backdrop-blur-sm px-4 py-2 shrink-0">
          <div className="flex gap-2 max-w-xs">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setPracticeMode('curated')}
              className={cn(
                "flex items-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-300",
                practiceMode === 'curated' 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <BookOpen className="w-4 h-4" />
              <span>Curated Problems</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setPracticeMode('ai-generated')}
              className={cn(
                "flex items-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-300",
                practiceMode === 'ai-generated' 
                  ? "bg-accent text-accent-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Wand2 className="w-4 h-4" />
              <span>AI Unlimited</span>
            </motion.button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          {practiceMode === 'curated' ? (
            <>
              {/* Sidebar */}
              <AnimatePresence initial={false}>
                {showSidebar && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 340, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="shrink-0 border-r border-border/30 overflow-hidden bg-card/30 backdrop-blur-sm"
                  >
                    <div className="h-full w-[340px]">
                      <ProblemList
                        problems={problems}
                        selectedProblem={selectedProblem}
                        onSelectProblem={setSelectedProblem}
                        solvedProblems={progress.solvedProblems}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Editor Area — resizable & collapsible */}
              <div className="flex-1 overflow-hidden min-w-0">
                {selectedProblem ? (
                  <ResizablePanelGroup direction="horizontal" className="h-full">
                    <ResizablePanel defaultSize={42} minSize={22} collapsible collapsedSize={0} className="bg-card/20 backdrop-blur-sm">
                      <ScrollArea className="h-full">
                        <ProblemDescription problem={selectedProblem} />
                      </ScrollArea>
                    </ResizablePanel>
                    <ResizableHandle withHandle className="bg-border/40 hover:bg-primary/40 transition-colors" />
                    <ResizablePanel defaultSize={58} minSize={30} className="bg-card/20 backdrop-blur-sm">
                      <div className="h-full flex flex-col overflow-hidden">
                        <CodeEditor
                          problem={selectedProblem}
                          onSubmit={handleSubmit}
                          onRequestHint={handleRequestHint}
                          onRequestReview={handleRequestReview}
                        />
                      </div>
                    </ResizablePanel>
                  </ResizablePanelGroup>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <div className="relative mx-auto w-20 h-20 mb-6">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-2xl blur-xl" />
                        <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20 flex items-center justify-center">
                          <Code2 className="w-10 h-10 text-primary/60" />
                        </div>
                      </div>
                      <p className="text-muted-foreground font-medium">Select a problem to start coding</p>
                      <p className="text-sm text-muted-foreground/60 mt-1">Choose from 37 curated DSA challenges</p>
                    </motion.div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* AI Generated Mode - Desktop */
            <>
              {/* AI Question Generator Sidebar */}
              <div className="w-[380px] shrink-0 border-r border-border/30 overflow-hidden bg-card/30 backdrop-blur-sm">
                <AIQuestionGenerator
                  onQuestionGenerated={handleAIQuestionGenerated}
                  onStartCoding={handleStartCodingAI}
                />
              </div>

              {/* AI Question Content */}
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-w-0">
                {aiGeneratedQuestion ? (
                  <>
                    {/* AI Problem Description */}
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="w-full lg:w-2/5 xl:w-[42%] border-b lg:border-b-0 lg:border-r border-border/30 overflow-hidden flex flex-col bg-card/20 backdrop-blur-sm"
                    >
                      <ScrollArea className="flex-1">
                        <div className="p-5">
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Wand2 className="w-5 h-5 text-purple-400" />
                              <span className="text-xs font-medium text-purple-400 uppercase tracking-wide">AI Generated</span>
                            </div>
                            <h2 className="text-xl font-bold text-foreground mb-3">{aiGeneratedQuestion.title}</h2>
                            <div className="flex gap-2 mb-4">
                              <span className={cn(
                                "px-3 py-1 rounded-lg text-xs font-medium capitalize",
                                aiGeneratedQuestion.difficulty === 'easy' && "bg-green-500/20 text-green-400 border border-green-500/30",
                                aiGeneratedQuestion.difficulty === 'medium' && "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
                                aiGeneratedQuestion.difficulty === 'hard' && "bg-red-500/20 text-red-400 border border-red-500/30"
                              )}>
                                {aiGeneratedQuestion.difficulty}
                              </span>
                              <span className="px-3 py-1 rounded-lg text-xs font-medium bg-secondary text-muted-foreground capitalize border border-border/30">
                                {aiGeneratedQuestion.category.replace('-', ' ')}
                              </span>
                            </div>
                          </div>
                          
                          <p className="text-foreground leading-relaxed mb-6 whitespace-pre-wrap">{aiGeneratedQuestion.description}</p>
                          
                          <div className="bg-secondary/30 rounded-xl p-4 mb-4 border border-border/30">
                            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                              <Code2 className="w-4 h-4 text-blue-400" />
                              Examples
                            </h3>
                            <pre className="text-sm font-mono whitespace-pre-wrap text-muted-foreground">{aiGeneratedQuestion.examples}</pre>
                          </div>
                          
                          {aiGeneratedQuestion.constraints_text && (
                            <div className="bg-secondary/30 rounded-xl p-4 border border-border/30">
                              <h3 className="text-sm font-semibold text-foreground mb-3">Constraints</h3>
                              <pre className="text-sm font-mono whitespace-pre-wrap text-muted-foreground">{aiGeneratedQuestion.constraints_text}</pre>
                            </div>
                          )}
                          
                          {aiGeneratedQuestion.hints && aiGeneratedQuestion.hints.length > 0 && (
                            <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                              <p className="text-xs font-medium text-yellow-400 mb-1">💡 {aiGeneratedQuestion.hints.length} hints available</p>
                              <p className="text-xs text-muted-foreground">Use the AI Tutor for help!</p>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </motion.div>
                    
                    {/* AI Code Editor */}
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex-1 flex flex-col overflow-hidden min-w-0 bg-card/20 backdrop-blur-sm"
                    >
                      <AICodeEditor
                        problem={aiGeneratedQuestion}
                        onSubmit={handleAISubmit}
                        onRequestHint={handleRequestHint}
                        onRequestReview={handleRequestReview}
                        isAIGenerated={true}
                      />
                    </motion.div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <div className="relative mx-auto w-20 h-20 mb-6">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl blur-xl" />
                        <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 flex items-center justify-center">
                          <Wand2 className="w-10 h-10 text-purple-400/60" />
                        </div>
                      </div>
                      <p className="text-muted-foreground font-medium">Generate your first AI question</p>
                      <p className="text-sm text-muted-foreground/60 mt-1">Use the generator on the left to create unlimited problems</p>
                    </motion.div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* AI Tutor Panel */}
      <AnimatePresence>
        {showAITutor && (
          <AITutorPanel
            problem={practiceMode === 'curated' ? selectedProblem : aiGeneratedQuestion}
            isOpen={showAITutor}
            onClose={() => {
              setShowAITutor(false);
              setAITutorType(null);
            }}
            initialType={aiTutorType || undefined}
            initialCode={aiTutorCode}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
