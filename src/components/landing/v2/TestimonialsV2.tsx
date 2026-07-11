import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const items = [
  { name: "Aarav Mehta", role: "SDE-1 @ Razorpay", text: "Went from broken Python to a paying offer in 5 months. The Arena battles made grinding actually fun.", color: "from-primary to-accent" },
  { name: "Sneha Kulkarni", role: "ML Eng. @ Fractal", text: "The GenAI cohort + weekly hackathons gave me 4 real projects I now use in every interview.", color: "from-accent to-cyan" },
  { name: "Karthik R.", role: "Founder, Studio42", text: "Hack The Future is the Duolingo of coding. My team logs in daily just for the streak.", color: "from-cyan to-primary" },
];

const TestimonialsV2 = () => (
  <section className="py-24 sm:py-32 relative">
    <div className="container mx-auto px-4">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-xs uppercase tracking-[0.25em] text-accent font-mono mb-3">Student stories</p>
        <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Built by learners. <span className="text-gradient">Trusted by hiring teams.</span>
        </h2>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {items.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="glass-card rounded-3xl p-7 relative overflow-hidden"
          >
            <Quote className="w-8 h-8 text-primary/30 mb-3" />
            <p className="text-foreground/90 leading-relaxed mb-6">{t.text}</p>
            <div className="flex items-center gap-3 pt-5 border-t border-white/5">
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} grid place-items-center font-display font-bold text-white`}>
                {t.name[0]}
              </div>
              <div>
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground font-mono">{t.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsV2;