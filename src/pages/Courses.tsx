import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Star, Clock, Users, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import HeaderV2 from "@/components/landing/v2/HeaderV2";
import FooterV2 from "@/components/landing/v2/FooterV2";
import { cn } from "@/lib/utils";

type Course = {
  title: string;
  cat: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  hours: number;
  students: number;
  rating: number;
  price: string;
  tag?: string;
  color: string;
};

const CATEGORIES = ["All", "Beginner", "Frontend", "Backend", "Databases", "AI", "Cloud / DevOps", "Mobile", "Cyber Security"];

const courses: Course[] = [
  { title: "Generative AI Development", cat: "AI", level: "Advanced", hours: 180, students: 8200, rating: 4.9, price: "₹24,999", tag: "Cohort", color: "from-primary to-accent" },
  { title: "Full-Stack with React + Node", cat: "Frontend", level: "Intermediate", hours: 120, students: 22400, rating: 4.8, price: "₹3,999", tag: "Bestseller", color: "from-accent to-cyan" },
  { title: "DSA Mastery in C++ / Java", cat: "Beginner", level: "Intermediate", hours: 95, students: 41200, rating: 4.9, price: "₹2,499", tag: "Top rated", color: "from-cyan to-primary" },
  { title: "Python for Beginners", cat: "Beginner", level: "Beginner", hours: 40, students: 58300, rating: 4.7, price: "Free", color: "from-success to-cyan" },
  { title: "Next.js 15 in Depth", cat: "Frontend", level: "Advanced", hours: 60, students: 11200, rating: 4.9, price: "₹2,999", color: "from-primary to-cyan" },
  { title: "Spring Boot for Backend Engineers", cat: "Backend", level: "Advanced", hours: 70, students: 7600, rating: 4.7, price: "₹3,499", color: "from-accent to-primary" },
  { title: "PostgreSQL & SQL Fluency", cat: "Databases", level: "Intermediate", hours: 35, students: 14200, rating: 4.8, price: "₹1,499", color: "from-cyan to-accent" },
  { title: "Machine Learning Foundations", cat: "AI", level: "Intermediate", hours: 110, students: 19400, rating: 4.8, price: "₹4,499", color: "from-primary to-accent" },
  { title: "AWS Cloud Architect", cat: "Cloud / DevOps", level: "Advanced", hours: 80, students: 9200, rating: 4.7, price: "₹3,999", color: "from-warning to-danger" },
  { title: "Docker & Kubernetes Pro", cat: "Cloud / DevOps", level: "Advanced", hours: 55, students: 6800, rating: 4.8, price: "₹2,999", color: "from-cyan to-primary" },
  { title: "Flutter for Cross-Platform", cat: "Mobile", level: "Intermediate", hours: 65, students: 12100, rating: 4.7, price: "₹2,499", color: "from-accent to-cyan" },
  { title: "Ethical Hacking & OWASP", cat: "Cyber Security", level: "Intermediate", hours: 75, students: 8400, rating: 4.8, price: "₹3,499", color: "from-danger to-accent" },
];

const Courses = () => {
  const [active, setActive] = useState("All");
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      courses.filter((c) => {
        const matchCat = active === "All" || c.cat === active || c.level === active;
        const matchQ = !q || c.title.toLowerCase().includes(q.toLowerCase());
        return matchCat && matchQ;
      }),
    [active, q]
  );

  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-x-clip">
      <HeaderV2 />
      <div className="absolute inset-x-0 top-0 h-[420px] aurora-bg opacity-60 -z-10" />

      <section className="container mx-auto px-4 pt-28 sm:pt-32 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-3">Course catalog</p>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tighter">
            300+ courses. <span className="text-gradient">One path to job-ready.</span>
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl">
            Hand-crafted curricula from senior engineers, paired with playgrounds,
            projects, certificates and the AI Mentor — built into every lesson.
          </p>
        </motion.div>

        {/* Search + filters */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search courses, skills, topics…"
              className="pl-9 h-11 bg-white/[0.03] border-white/10"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition",
                  active === c
                    ? "bg-white/10 border-white/20 text-foreground"
                    : "border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (i % 6) * 0.05 }}
              whileHover={{ y: -4 }}
              className="group relative glass-card rounded-2xl overflow-hidden flex flex-col"
            >
              <div className={`relative h-36 bg-gradient-to-br ${c.color}`}>
                <div className="absolute inset-0 opacity-30 grid-bg" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="text-[10px] px-2 py-1 rounded-full bg-black/30 backdrop-blur text-white font-mono uppercase tracking-wider">
                    {c.cat}
                  </span>
                  {c.tag && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-white text-black font-semibold">
                      {c.tag}
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-display font-bold text-lg leading-snug mb-2">{c.title}</h3>
                <div className="flex items-center gap-3 text-[11px] font-mono text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 text-warning" />{c.rating}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{c.hours}h</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" />{(c.students / 1000).toFixed(1)}k</span>
                  <span className="ml-auto">{c.level}</span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="font-display font-extrabold text-xl text-gradient">{c.price}</div>
                  <Button size="sm" className="gradient-primary text-white">Enroll</Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No courses match — try a different search.
          </div>
        )}
      </section>

      <FooterV2 />
    </main>
  );
};

export default Courses;