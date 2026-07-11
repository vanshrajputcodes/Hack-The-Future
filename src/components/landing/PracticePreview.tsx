import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Code2, Sparkles, Trophy, Flame, Brain, ArrowRight, CheckCircle, 
  ChevronRight, Play, Terminal, Zap, Target, BookOpen, Lightbulb,
  MessageSquare, TrendingUp, Award, Clock, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useUserProgress } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";

const sampleProblems = [
  { title: "Two Sum", difficulty: "easy", category: "Arrays", acceptance: 78 },
  { title: "Valid Parentheses", difficulty: "easy", category: "Stack", acceptance: 65 },
  { title: "3Sum", difficulty: "medium", category: "Two Pointers", acceptance: 42 },
  { title: "LRU Cache", difficulty: "medium", category: "Hash Table", acceptance: 38 },
  { title: "Merge k Sorted Lists", difficulty: "hard", category: "Linked Lists", acceptance: 32 },
  { title: "Trapping Rain Water", difficulty: "hard", category: "Two Pointers", acceptance: 28 },
];

const platformFeatures = [
  {
    icon: Code2,
    title: "25+ Curated Problems",
    description: "Handpicked DSA challenges covering Arrays, Trees, Graphs, Dynamic Programming, and more",
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
  },
  {
    icon: Brain,
    title: "AI-Powered Tutor",
    description: "Get intelligent hints, code reviews, and personalized explanations powered by advanced AI",
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
  },
  {
    icon: Terminal,
    title: "Live Code Execution",
    description: "Write, test, and debug your code with instant feedback and comprehensive test cases",
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description: "Track your performance, build streaks, and see your improvement over time",
    color: "from-orange-500 to-yellow-500",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
  },
];

const aiCapabilities = [
  { icon: Lightbulb, text: "Smart Hints", description: "Progressive hints that guide without spoiling" },
  { icon: MessageSquare, text: "Code Review", description: "Detailed feedback on your solutions" },
  { icon: BookOpen, text: "Explanations", description: "Learn the concepts behind each problem" },
  { icon: Zap, text: "Optimization Tips", description: "Improve time & space complexity" },
];

const codeSnippet = `function twoSum(nums, target) {
  const map = new Map();
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    
    map.set(nums[i], i);
  }
  
  return [];
}`;

export default function PracticePreview() {
  const { progress } = useUserProgress();
  const [activeFeature, setActiveFeature] = useState(0);
  const [typedCode, setTypedCode] = useState("");
  const [showResults, setShowResults] = useState(false);

  // Typing animation for code
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= codeSnippet.length) {
        setTypedCode(codeSnippet.slice(0, index));
        index++;
      } else {
        setTimeout(() => setShowResults(true), 500);
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % platformFeatures.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const totalSolved = progress.stats.easy + progress.stats.medium + progress.stats.hard;

  return (
    <section id="practice" className="py-24 px-4 relative overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-purple-500/20 border border-primary/30 mb-6"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">NEW: AI-Powered Coding Platform</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </motion.div>
          
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="text-foreground">Master DSA with </span>
            <span className="bg-gradient-to-r from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Code Lab
            </span>
          </h2>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            A world-class coding practice environment with <span className="text-primary font-medium">AI tutoring</span>, 
            progress tracking, and 25+ carefully curated problems. 
            <span className="text-foreground font-medium"> Better than LeetCode</span> — built specifically for learners.
          </p>

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-10">
            {[
              { icon: Code2, value: "25+", label: "DSA Problems" },
              { icon: Brain, value: "AI", label: "Powered Tutor" },
              { icon: Users, value: "Free", label: "No Signup" },
              { icon: Clock, value: "∞", label: "Unlimited Practice" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card/50 border border-border/50"
              >
                <stat.icon className="w-4 h-4 text-primary" />
                <span className="font-bold text-foreground">{stat.value}</span>
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Main Interactive Demo */}
        <div className="grid lg:grid-cols-2 gap-10 items-start mb-20">
          {/* Left: Live Code Editor Demo */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-2xl blur-xl" />
            
            <div className="relative glass-card rounded-2xl overflow-hidden border border-primary/30 shadow-2xl shadow-primary/10">
              {/* Editor Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-card/80 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1 rounded bg-secondary/50">
                    <Terminal className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">two-sum.js</span>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs text-green-400 border-green-400/30">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Easy
                </Badge>
              </div>

              {/* Code Area */}
              <div className="p-4 bg-background/50 min-h-[300px] font-mono text-sm">
                <pre className="text-muted-foreground whitespace-pre-wrap">
                  <code>{typedCode}<span className="animate-pulse text-primary">|</span></code>
                </pre>
              </div>

              {/* Results Panel */}
              <AnimatePresence>
                {showResults && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="border-t border-border/50"
                  >
                    <div className="p-4 bg-green-500/5">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="font-medium text-green-400">All Tests Passed!</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {["Test 1 ✓", "Test 2 ✓", "Test 3 ✓"].map((test, i) => (
                          <motion.div
                            key={test}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.15 }}
                            className="p-2 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-center"
                          >
                            {test}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Bar */}
              <div className="flex items-center justify-between p-3 bg-card/50 border-t border-border/50">
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    <Lightbulb className="w-3 h-3 mr-1 text-yellow-400" />
                    Hint
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    <MessageSquare className="w-3 h-3 mr-1 text-purple-400" />
                    AI Review
                  </Button>
                </div>
                <Button size="sm" className="gradient-primary text-primary-foreground text-xs">
                  <Play className="w-3 h-3 mr-1" />
                  Run Tests
                </Button>
              </div>
            </div>

            {/* Floating AI Tutor Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 20 }}
              whileInView={{ opacity: 1, scale: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="absolute -bottom-6 -right-6 max-w-[220px] p-4 rounded-xl glass-card border border-purple-500/40 shadow-lg shadow-purple-500/10"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                  <Brain className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">AI Tutor says:</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    "Great use of a hash map! This gives O(n) time complexity. 🎯"
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right: Features Grid */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            {platformFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                onMouseEnter={() => setActiveFeature(index)}
                className={cn(
                  "relative p-5 rounded-xl cursor-pointer transition-all duration-300",
                  "border backdrop-blur-sm",
                  activeFeature === index
                    ? `${feature.bgColor} ${feature.borderColor} shadow-lg`
                    : "bg-card/30 border-border/50 hover:bg-card/50"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "p-3 rounded-xl bg-gradient-to-br",
                    feature.color,
                    "text-white shadow-lg"
                  )}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                      {feature.title}
                      {activeFeature === index && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          <ChevronRight className="w-4 h-4 text-primary" />
                        </motion.span>
                      )}
                    </h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Progress Card */}
            {totalSolved > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-5 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/30"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Award className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Your Progress</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                    <p className="text-xl font-bold text-green-400">{progress.stats.easy}</p>
                    <p className="text-xs text-muted-foreground">Easy</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <p className="text-xl font-bold text-yellow-400">{progress.stats.medium}</p>
                    <p className="text-xs text-muted-foreground">Medium</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-xl font-bold text-red-400">{progress.stats.hard}</p>
                    <p className="text-xs text-muted-foreground">Hard</p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* AI Capabilities Row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-foreground mb-2">AI Tutor Capabilities</h3>
            <p className="text-muted-foreground">Your personal coding mentor, available 24/7</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {aiCapabilities.map((cap, index) => (
              <motion.div
                key={cap.text}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl bg-card/50 border border-border/50 hover:border-purple-500/30 transition-all duration-300 group text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <cap.icon className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="font-medium text-foreground mb-1">{cap.text}</h4>
                <p className="text-xs text-muted-foreground">{cap.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <div className="inline-block p-8 rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 border border-primary/30">
            <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Level Up Your Coding Skills?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Start practicing now with our AI-powered platform. No signup required, 
              your progress is saved automatically.
            </p>
            
            <Link to="/practice">
              <Button size="lg" className="gradient-primary text-primary-foreground font-semibold px-10 py-6 text-lg group shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all">
                <Play className="w-5 h-5 mr-2" />
                Start Coding Now
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            
            <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" /> No signup
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" /> 100% Free
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" /> Progress saved locally
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
