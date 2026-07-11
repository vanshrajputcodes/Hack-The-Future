import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Problem, getDifficultyColor, getCategoryIcon } from "@/lib/problems";
import { Building2, Lightbulb, FileText, Code, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProblemDescriptionProps {
  problem: Problem;
}

export default function ProblemDescription({ problem }: ProblemDescriptionProps) {
  return (
    <div className="flex flex-col h-full min-h-0 bg-transparent">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-border/30">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          key={problem.slug}
        >
          {/* Problem Title */}
          <div className="flex items-start gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/20 flex items-center justify-center text-2xl shrink-0">
              {getCategoryIcon(problem.category)}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-foreground leading-tight mb-1">{problem.title}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge 
                  variant="outline" 
                  className={cn("capitalize font-semibold", getDifficultyColor(problem.difficulty))}
                >
                  {problem.difficulty}
                </Badge>
                <Badge variant="secondary" className="capitalize text-xs">
                  {problem.category.replace('-', ' ')}
                </Badge>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {problem.acceptance_rate && (
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                <span>{problem.acceptance_rate}% acceptance</span>
              </div>
            )}
            {problem.companies && problem.companies.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                <span>{problem.companies.length} companies</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="description" className="flex-1 flex flex-col min-h-0">
        <div className="px-4 border-b border-border/30">
          <TabsList className="w-full justify-start rounded-none border-none bg-transparent p-0 h-auto gap-0">
            <TabsTrigger 
              value="description" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-3 px-4 text-sm font-medium"
            >
              <FileText className="w-4 h-4 mr-2" />
              Description
            </TabsTrigger>
            <TabsTrigger 
              value="hints" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-yellow-500 data-[state=active]:text-yellow-500 py-3 px-4 text-sm font-medium"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Hints
            </TabsTrigger>
            <TabsTrigger 
              value="companies" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:text-blue-500 py-3 px-4 text-sm font-medium"
            >
              <Building2 className="w-4 h-4 mr-2" />
              Companies
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <TabsContent value="description" className="mt-0 p-4 sm:p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key={problem.slug + '-desc'}
              className="space-y-5"
            >
              {/* Description */}
              <div>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {problem.description}
                </p>
              </div>

              {/* Examples */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Code className="w-4 h-4 text-blue-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">Examples</h3>
                </div>
                <div className="bg-secondary/30 rounded-xl p-4 font-mono text-xs sm:text-sm whitespace-pre-wrap border border-border/30 overflow-x-auto">
                  {problem.examples}
                </div>
              </div>

              {/* Constraints */}
              {problem.constraints_text && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                      <Target className="w-4 h-4 text-orange-400" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">Constraints</h3>
                  </div>
                  <div className="bg-secondary/30 rounded-xl p-4 font-mono text-xs sm:text-sm whitespace-pre-wrap border border-border/30">
                    {problem.constraints_text}
                  </div>
                </div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="hints" className="mt-0 p-4 sm:p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Problem Hints</h3>
                  <p className="text-xs text-muted-foreground">Reveal hints progressively to solve the problem</p>
                </div>
              </div>
              
              {problem.hints?.map((hint, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-orange-500/5 border border-yellow-500/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-yellow-400">{index + 1}</span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{hint}</p>
                  </div>
                </motion.div>
              ))}
              
              {(!problem.hints || problem.hints.length === 0) && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center mx-auto mb-4">
                    <Lightbulb className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p className="text-muted-foreground font-medium">No hints available</p>
                  <p className="text-sm text-muted-foreground/60 mt-1">Try solving this one on your own!</p>
                </div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="companies" className="mt-0 p-4 sm:p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Asked at these companies</h3>
                  <p className="text-xs text-muted-foreground">Popular interview question at top tech companies</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {problem.companies?.map((company, index) => (
                  <motion.div
                    key={company}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Badge 
                      variant="secondary" 
                      className="text-sm py-2 px-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 hover:border-blue-500/40 transition-colors"
                    >
                      {company}
                    </Badge>
                  </motion.div>
                ))}
              </div>
              
              {(!problem.companies || problem.companies.length === 0) && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/30 flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                  <p className="text-muted-foreground font-medium">No company data available</p>
                  <p className="text-sm text-muted-foreground/60 mt-1">This is a great practice problem!</p>
                </div>
              )}
            </motion.div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
