import { motion } from "framer-motion";
import { Calendar, Trophy, Users, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";

const events = [
  { month: "JUL", day: "12", title: "GenAI Build Wars", prize: "₹10,000", track: "AI · 48 hrs", status: "Registration open" },
  { month: "AUG", day: "09", title: "Full-Stack Cup", prize: "₹7,500", track: "Web · 36 hrs", status: "Coming soon" },
  { month: "SEP", day: "20", title: "Cyber Defenders", prize: "₹5,000", track: "Security · CTF", status: "Coming soon" },
];

const Hackathons = () => (
  <section id="hackathons" className="py-24 sm:py-32">
    <div className="container mx-auto px-4">
      <div className="max-w-2xl mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-3 flex items-center gap-2">
          <Radio className="w-4 h-4" /> Monthly Hackathons
        </p>
        <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Build under pressure. <span className="text-gradient">Win sponsored prizes.</span>
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {events.map((e, i) => (
          <motion.div
            key={e.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="group relative glass-card rounded-3xl p-6 overflow-hidden neon-border"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="text-center bg-white/5 rounded-xl px-3 py-2 border border-white/10">
                <div className="text-[10px] font-mono text-cyan">{e.month}</div>
                <div className="font-display font-extrabold text-2xl leading-none">{e.day}</div>
              </div>
              <span className="text-[10px] px-2 py-1 rounded-full bg-success/15 text-success font-mono">
                {e.status}
              </span>
            </div>
            <h3 className="font-display font-bold text-xl mb-2">{e.title}</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground font-mono mb-5">
              <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" />{e.track}</span>
            </div>
            <div className="flex items-center justify-between pt-5 border-t border-white/5">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Prize pool</div>
                <div className="font-display font-bold text-lg text-gradient flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-warning" />
                  {e.prize}
                </div>
              </div>
              <Button size="sm" variant="outline" className="border-white/15">Register</Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default Hackathons;