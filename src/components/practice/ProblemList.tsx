import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, CheckCircle2, Circle, Trophy, ChevronDown, Flame, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Problem, getDifficultyColor, getCategoryIcon } from "@/lib/problems";
import { cn } from "@/lib/utils";

interface ProblemListProps {
  problems: Problem[];
  selectedProblem: Problem | null;
  onSelectProblem: (problem: Problem) => void;
  solvedProblems: string[];
}

const categories = [
  'all', 'arrays', 'strings', 'linked-lists', 'trees', 'graphs',
  'dynamic-programming', 'two-pointers', 'sliding-window', 'hash-table',
  'stack-queue', 'searching', 'recursion', 'math'
];

const difficulties = ['all', 'easy', 'medium', 'hard'];

const difficultyStyles = {
  easy: 'bg-green-500 hover:bg-green-600 text-white',
  medium: 'bg-yellow-500 hover:bg-yellow-600 text-white',
  hard: 'bg-red-500 hover:bg-red-600 text-white',
  all: 'bg-primary hover:bg-primary/90 text-primary-foreground',
};

export default function ProblemList({ problems, selectedProblem, onSelectProblem, solvedProblems }: ProblemListProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const filteredProblems = useMemo(() => {
    return problems.filter(problem => {
      const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase()) ||
        problem.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "all" || problem.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === "all" || problem.difficulty === selectedDifficulty;
      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [problems, search, selectedCategory, selectedDifficulty]);

  const stats = useMemo(() => {
    const solved = solvedProblems.length;
    const easy = problems.filter(p => p.difficulty === 'easy' && solvedProblems.includes(p.slug)).length;
    const medium = problems.filter(p => p.difficulty === 'medium' && solvedProblems.includes(p.slug)).length;
    const hard = problems.filter(p => p.difficulty === 'hard' && solvedProblems.includes(p.slug)).length;
    return { solved, easy, medium, hard, total: problems.length };
  }, [problems, solvedProblems]);

  const progressPercent = (stats.solved / stats.total) * 100;

  return (
    <div className="flex flex-col h-full min-h-0 bg-transparent">
      {/* Stats Header */}
      <div className="p-4 border-b border-border/30">
        {/* Progress Ring */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative w-16 h-16">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-secondary"
              />
              <motion.circle
                cx="32"
                cy="32"
                r="28"
                stroke="url(#progressGradient)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                initial={{ strokeDasharray: "0 176" }}
                animate={{ strokeDasharray: `${progressPercent * 1.76} 176` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <span className="text-lg font-bold text-foreground">{stats.solved}</span>
                <span className="text-xs text-muted-foreground">/{stats.total}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 grid grid-cols-3 gap-2">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="text-center p-2 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20"
            >
              <div className="text-lg font-bold text-green-400">{stats.easy}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Easy</div>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="text-center p-2 rounded-xl bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border border-yellow-500/20"
            >
              <div className="text-lg font-bold text-yellow-400">{stats.medium}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Med</div>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="text-center p-2 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20"
            >
              <div className="text-lg font-bold text-red-400">{stats.hard}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Hard</div>
            </motion.div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-secondary/30 border-border/30 rounded-xl focus:border-primary/50 transition-colors"
          />
        </div>

        {/* Filter Toggle */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowFilters(!showFilters)}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-secondary/20 hover:bg-secondary/30 transition-colors"
        >
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            Filters
            {(selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
              <Badge className="bg-primary/20 text-primary text-[10px] px-1.5">Active</Badge>
            )}
          </span>
          <motion.div animate={{ rotate: showFilters ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-3">
                {/* Difficulty */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Difficulty</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {difficulties.map(diff => (
                      <motion.button
                        key={diff}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all",
                          selectedDifficulty === diff 
                            ? difficultyStyles[diff as keyof typeof difficultyStyles]
                            : "bg-secondary/50 text-muted-foreground hover:bg-secondary/80"
                        )}
                      >
                        {diff}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Category</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {categories.slice(0, 8).map(cat => (
                      <motion.button
                        key={cat}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all",
                          selectedCategory === cat 
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary/50 text-muted-foreground hover:bg-secondary/80"
                        )}
                      >
                        {cat.replace('-', ' ')}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Problem List */}
      <ScrollArea className="flex-1">
        <div className="p-3">
          <AnimatePresence mode="popLayout">
            {filteredProblems.map((problem, index) => {
              const isSolved = solvedProblems.includes(problem.slug);
              const isSelected = selectedProblem?.slug === problem.slug;
              
              return (
                <motion.div
                  key={problem.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(index * 0.02, 0.3) }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelectProblem(problem)}
                  className={cn(
                    "p-3.5 rounded-xl cursor-pointer mb-2 transition-all duration-200",
                    "border backdrop-blur-sm",
                    isSelected 
                      ? "bg-gradient-to-r from-primary/20 to-purple-500/10 border-primary/50 shadow-lg shadow-primary/10" 
                      : "bg-card/30 border-border/30 hover:bg-card/50 hover:border-border/50",
                    isSolved && "border-l-4 border-l-green-500"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <motion.div 
                      className="mt-0.5"
                      initial={false}
                      animate={isSolved ? { scale: [1, 1.2, 1] } : {}}
                    >
                      {isSolved ? (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center">
                          <Circle className="w-3 h-3 text-muted-foreground/30" />
                        </div>
                      )}
                    </motion.div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-base">{getCategoryIcon(problem.category)}</span>
                        <h3 className="font-semibold text-sm text-foreground truncate">
                          {problem.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge 
                          variant="outline" 
                          className={cn("text-[10px] capitalize font-medium", getDifficultyColor(problem.difficulty))}
                        >
                          {problem.difficulty}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground capitalize">
                          {problem.category.replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    {problem.acceptance_rate && (
                      <div className="text-right">
                        <div className="text-xs font-medium text-foreground">{problem.acceptance_rate}%</div>
                        <div className="text-[10px] text-muted-foreground">acceptance</div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredProblems.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground font-medium">No problems found</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Try adjusting your filters</p>
            </motion.div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
