import { motion } from "framer-motion";
import { Sparkles, Calendar, Users, Clock, Award, CheckCircle2, Rocket, Bot, Database, Network, Code2, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import genaiThumbnail from "@/assets/genai-cohort-june-2026.png";

interface GenAIBatchProps {
  onEnrollClick: () => void;
}

const learningAreas = [
  { icon: Bot, label: "LLMs & OpenAI APIs" },
  { icon: Sparkles, label: "Prompt Engineering" },
  { icon: Network, label: "RAG Architectures" },
  { icon: Database, label: "Vector Databases" },
  { icon: Code2, label: "AI Web Apps" },
  { icon: Layers, label: "AI Agents & Automation" },
];

const highlights = [
  "Cohort-based interactive learning",
  "Live practical mentorship sessions",
  "Production-grade industry projects",
  "Portfolio & resume building",
  "Internship & career growth support",
  "2 years access & support",
  "Certificate of completion",
  "Community & networking access",
];

const GenAIBatch = ({ onEnrollClick }: GenAIBatchProps) => {
  const totalSeats = 30;
  const filledSeats = 8;
  const remaining = totalSeats - filledSeats;
  const fillPercentage = (filledSeats / totalSeats) * 100;

  return (
    <section id="genai-batch" className="py-20 sm:py-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-primary/50 text-primary text-sm font-medium mb-4 animate-pulse-glow">
            <Sparkles className="w-4 h-4" />
            New Featured Program — Cohort June 2026
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="text-gradient animate-shimmer">Generative AI</span> Development Program
          </h2>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Build, innovate, and deploy. Master LLMs, RAG, AI Agents, Vector DBs, and full-stack AI apps with hands-on projects and live mentorship.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto items-start">
          {/* Thumbnail */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-2xl overflow-hidden border border-primary/30 shadow-glow"
          >
            <img
              src={genaiThumbnail}
              alt="Generative AI Development Program — Cohort June 2026"
              className="w-full h-auto block"
              loading="lazy"
            />
            <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur text-xs font-bold text-primary border border-primary/40">
              FEATURED
            </div>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-baseline gap-3 mb-6">
              <span className="text-4xl sm:text-5xl font-extrabold text-gradient">₹24,999</span>
              <span className="text-sm text-muted-foreground">• 2 Years Access & Support</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { icon: Calendar, label: "Start", value: "June 2026" },
                { icon: Clock, label: "Access", value: "2 Years" },
                { icon: Users, label: "Seats", value: `${totalSeats} Total` },
                { icon: Award, label: "Certificate", value: "Included" },
              ].map((d) => (
                <div key={d.label} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                  <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <d.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{d.label}</div>
                    <div className="text-sm font-semibold truncate">{d.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Seats Filled</span>
                <span className="font-semibold text-primary">{filledSeats}/{totalSeats} • {remaining} left</span>
              </div>
              <Progress value={fillPercentage} className="h-3" />
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Key Learning Areas</h4>
              <div className="grid grid-cols-2 gap-2">
                {learningAreas.map((a) => (
                  <div key={a.label} className="flex items-center gap-2 text-sm">
                    <a.icon className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{a.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="flex-1 gradient-primary hover:opacity-90 transition-all shadow-glow"
                onClick={onEnrollClick}
              >
                <Rocket className="mr-2 h-4 w-4" />
                Enroll Now — ₹24,999
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex-1 border-primary/30 hover:border-primary hover:bg-primary/10"
                onClick={() => window.open("https://trivia.hackthefuture.in/", "_blank")}
              >
                Take Admission Test
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Highlights strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {highlights.map((h) => (
            <div key={h} className="flex items-center gap-2 p-3 rounded-xl glass-card text-sm">
              <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
              <span>{h}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default GenAIBatch;