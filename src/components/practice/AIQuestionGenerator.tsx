import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Loader2, Sparkles, RefreshCw, Trophy, ChevronRight, Lock, Crown, Infinity as InfinityIcon, Brain, Target, Zap, Code2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import ProUnlockModal from "@/components/ProUnlockModal";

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

interface AIQuestionGeneratorProps {
  onQuestionGenerated: (question: AIQuestion) => void;
  onStartCoding: () => void;
}

const GENERATE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-question`;

const categories = [
  { value: "any", label: "Any Topic" },
  { value: "arrays", label: "Arrays" },
  { value: "strings", label: "Strings" },
  { value: "math", label: "Math & Logic" },
  { value: "recursion", label: "Recursion" },
  { value: "dynamic-programming", label: "Dynamic Programming" },
  { value: "sorting", label: "Sorting" },
  { value: "searching", label: "Searching" },
  { value: "trees", label: "Trees" },
  { value: "graphs", label: "Graphs" },
  { value: "linked-lists", label: "Linked Lists" },
  { value: "stack-queue", label: "Stack & Queue" },
  { value: "hash-table", label: "Hash Table" },
  { value: "two-pointers", label: "Two Pointers" },
  { value: "sliding-window", label: "Sliding Window" },
];

const difficulties = [
  { value: "any", label: "Any Difficulty" },
  { value: "easy", label: "Easy", color: "text-green-400" },
  { value: "medium", label: "Medium", color: "text-yellow-400" },
  { value: "hard", label: "Hard", color: "text-red-400" },
];

export default function AIQuestionGenerator({ onQuestionGenerated, onStartCoding }: AIQuestionGeneratorProps) {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const isPremium = !!profile?.is_premium;
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("any");
  const [selectedDifficulty, setSelectedDifficulty] = useState("any");
  const [generatedQuestion, setGeneratedQuestion] = useState<AIQuestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [proOpen, setProOpen] = useState(false);

  const generateQuestion = useCallback(async () => {
    if (!user) { navigate("/auth"); return; }
    if (!isPremium) {
      // Re-check server-side in case admin just approved
      await refreshProfile();
      if (!profile?.is_premium) {
        setProOpen(true);
        return;
      }
    }
    setIsGenerating(true);
    setError(null);
    setGeneratedQuestion(null);

    try {
      const resp = await fetch(GENERATE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          category: selectedCategory === "any" ? undefined : selectedCategory,
          difficulty: selectedDifficulty === "any" ? undefined : selectedDifficulty,
        }),
      });

      if (!resp.ok) {
        const errorData = await resp.json();
        throw new Error(errorData.error || "Failed to generate question");
      }

      const question = await resp.json();
      setGeneratedQuestion(question);
      onQuestionGenerated(question);
    } catch (err: any) {
      console.error("Error generating question:", err);
      setError(err.message || "Failed to generate question. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [selectedCategory, selectedDifficulty, onQuestionGenerated, user, isPremium, navigate, refreshProfile, profile]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "medium": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "hard": return "bg-red-500/20 text-red-400 border-red-500/30";
      default: return "bg-secondary text-foreground";
    }
  };

  return (
    <div className="h-full flex flex-col">
      <ProUnlockModal open={proOpen} onOpenChange={setProOpen} featureName="AI Question Generator" />
      {!isPremium && (
        <div className="px-4 pt-4">
          <button
            onClick={() => setProOpen(true)}
            className="w-full flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors p-3 text-left"
          >
            <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent grid place-items-center shrink-0">
              <Crown className="w-4 h-4 text-primary-foreground" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-foreground">Pro required</span>
              <span className="block text-xs text-muted-foreground truncate">Unlock unlimited AI questions from ₹129/mo</span>
            </span>
            <Lock className="w-4 h-4 text-primary shrink-0" />
          </button>
        </div>
      )}
      {/* Header */}
      <div className="p-4 border-b border-border/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
            <Wand2 className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">AI Question Generator</h2>
            <p className="text-xs text-muted-foreground">Unlimited practice questions powered by AI</p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Category</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="bg-secondary/30 border-border/30">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Difficulty</label>
            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="bg-secondary/30 border-border/30">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                {difficulties.map(diff => (
                  <SelectItem key={diff.value} value={diff.value}>
                    <span className={diff.color}>{diff.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Generate Button */}
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="mt-4">
          <Button
            onClick={generateQuestion}
            disabled={isGenerating}
            className="w-full h-11 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Generating Question...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate New Question
              </>
            )}
          </Button>
        </motion.div>

        {error && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-red-400 mt-3 text-center"
          >
            {error}
          </motion.p>
        )}
      </div>

      {/* Generated Question Preview */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {!generatedQuestion && !isGenerating && (
            <IntroAnimation />
          )}

          {isGenerating && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="relative w-20 h-20 mx-auto mb-4">
                <div className="absolute inset-0 rounded-2xl bg-purple-500/20 animate-ping" />
                <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
                </div>
              </div>
              <p className="text-muted-foreground font-medium">Creating your unique problem...</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Our AI is crafting something special!</p>
            </motion.div>
          )}

          {generatedQuestion && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/30">
                <CardContent className="p-4">
                  {/* Title & Badges */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-lg text-foreground">{generatedQuestion.title}</h3>
                    <Badge 
                      variant="outline" 
                      className={cn("capitalize shrink-0", getDifficultyColor(generatedQuestion.difficulty))}
                    >
                      {generatedQuestion.difficulty}
                    </Badge>
                  </div>
                  
                  <Badge variant="secondary" className="mb-3 capitalize">
                    {generatedQuestion.category.replace('-', ' ')}
                  </Badge>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {generatedQuestion.description}
                  </p>

                  {/* Example Preview */}
                  <div className="bg-secondary/30 rounded-lg p-3 mb-4">
                    <p className="text-xs text-muted-foreground mb-1 font-medium">Example:</p>
                    <pre className="text-xs text-foreground font-mono whitespace-pre-wrap line-clamp-4">
                      {generatedQuestion.examples}
                    </pre>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={generateQuestion}
                      className="flex-1"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      New Question
                    </Button>
                    <Button
                      size="sm"
                      onClick={onStartCoding}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                    >
                      Start Coding
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Hints Preview */}
              {generatedQuestion.hints && generatedQuestion.hints.length > 0 && (
                <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-xs font-medium text-yellow-400 mb-2">💡 {generatedQuestion.hints.length} hints available</p>
                  <p className="text-xs text-muted-foreground">Use the AI Tutor for help if you get stuck!</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function IntroAnimation() {
  const features = [
    { icon: InfinityIcon, title: "Unlimited Problems", desc: "Fresh questions on demand — never run out." },
    { icon: Brain, title: "Adaptive Difficulty", desc: "Tuned to your chosen topic and level." },
    { icon: Target, title: "Real Test Cases", desc: "Auto-graded with edge cases, instantly." },
    { icon: Lightbulb, title: "Guided Hints", desc: "Progressive nudges when you're stuck." },
  ];
  return (
    <div className="py-6">
      {/* Hero orbit */}
      <div className="relative h-40 mb-6 grid place-items-center overflow-hidden">
        <motion.div
          aria-hidden
          className="absolute w-40 h-40 rounded-full border border-border/40"
          animate={{ rotate: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        >
          {[0, 90, 180, 270].map((deg, i) => (
            <span
              key={i}
              className="absolute w-2 h-2 rounded-full bg-primary/70"
              style={{
                top: "50%", left: "50%",
                transform: `rotate(${deg}deg) translate(80px) translate(-4px, -4px)`,
              }}
            />
          ))}
        </motion.div>
        <motion.div
          aria-hidden
          className="absolute w-28 h-28 rounded-full border border-border/30"
          animate={{ rotate: -360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 14 }}
          className="relative w-16 h-16 rounded-2xl bg-card border border-border grid place-items-center shadow-sm"
        >
          <motion.div
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Wand2 className="w-7 h-7 text-primary" />
          </motion.div>
          <motion.span
            className="absolute -top-1 -right-1"
            animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Sparkles className="w-4 h-4 text-primary" />
          </motion.span>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-center mb-6"
      >
        <h3 className="font-display font-bold text-lg text-foreground">AI Unlimited</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Endless practice problems, graded in real time.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-2.5">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + i * 0.08, type: "spring", stiffness: 140, damping: 16 }}
            className="flex items-start gap-3 rounded-xl border border-border/60 bg-card/60 p-3"
          >
            <span className="w-9 h-9 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
              <f.icon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">{f.title}</div>
              <div className="text-xs text-muted-foreground">{f.desc}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-center text-xs text-muted-foreground/70 mt-5"
      >
        Pick a topic & difficulty above, then hit <span className="text-foreground font-medium">Generate</span>.
      </motion.p>
    </div>
  );
}
