import { motion } from "framer-motion";
import {
  Lightbulb,
  Users,
  Target,
  Award,
  BookOpen,
  Briefcase,
} from "lucide-react";

const highlights = [
  {
    icon: Lightbulb,
    title: "Hands-on Projects",
    description: "Build 10+ real-world AI/ML projects from scratch. No boring theory — pure practical learning.",
  },
  {
    icon: Users,
    title: "Micro Batches",
    description: "Only 25 students per batch ensures personalized attention and better learning outcomes.",
  },
  {
    icon: Target,
    title: "1:1 Mentorship",
    description: "Weekly personal sessions with industry mentors. Get your doubts cleared, career guided.",
  },
  {
    icon: BookOpen,
    title: "Industry Curriculum",
    description: "Curriculum designed with inputs from top tech companies. Learn what actually matters.",
  },
  {
    icon: Briefcase,
    title: "Placement Support",
    description: "Resume reviews, mock interviews, and direct referrals to our hiring partner network.",
  },
  {
    icon: Award,
    title: "Verified Certificate",
    description: "Industry-recognized certificate upon completion. Showcase your skills to recruiters.",
  },
];

const Highlights = () => {
  return (
    <section id="highlights" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Why Choose <span className="text-gradient">Hack The Future?</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            We've reimagined AI education. No fluff, just the skills that get you hired.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {highlights.map((highlight, i) => (
            <motion.div
              key={highlight.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="glass-card rounded-2xl p-6 group hover:border-primary/50 transition-all"
            >
              <motion.div
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.5 }}
                className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors"
              >
                <highlight.icon className="w-7 h-7 text-primary" />
              </motion.div>
              <h3 className="text-xl font-semibold mb-2">{highlight.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {highlight.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Highlights;
