import { motion } from "framer-motion";
import { ExternalLink, Rocket, Lightbulb, Users, Globe, Zap, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const AatmanirbharBatch = () => {
  const features = [
    { icon: Rocket, title: "Innovation First", desc: "Breakthrough ideas for a billion people" },
    { icon: Users, title: "Community Driven", desc: "Students, developers & visionaries unite" },
    { icon: Globe, title: "Global Impact", desc: "India as a tech excellence hub" },
    { icon: Zap, title: "Rapid Execution", desc: "From ideation to impact fast" },
  ];

  const domains = [
    { name: "Deep Tech", desc: "AI, ML, Robotics & Quantum" },
    { name: "Climate Tech", desc: "Clean Energy & AgriTech" },
    { name: "HealthTech", desc: "Digital Health & BioTech" },
    { name: "EdTech", desc: "Skill Development & Learning" },
    { name: "SpaceTech", desc: "Satellite & Aerospace" },
    { name: "FinTech", desc: "Digital Payments & RegTech" },
  ];

  return (
    <section id="aatmanirbhar" className="py-20 sm:py-28 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-primary/50 text-primary text-sm font-medium mb-4 animate-pulse-glow">
            <Target className="w-4 h-4" />
            Featured Program — Cohort 01 Open
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="text-gradient animate-shimmer">Aatmanirbhar</span> Batch
          </h2>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Building the Future of India — A project-based innovation initiative where traditional roots meet futuristic wings.
          </p>
        </motion.div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto mb-16">
          {/* Video Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-4 overflow-hidden"
          >
            <AspectRatio ratio={16 / 9} className="rounded-xl overflow-hidden">
              <iframe
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&controls=1&modestbranding=1"
                title="Aatmanirbhar Batch Introduction"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </AspectRatio>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">Watch the vision behind Aatmanirbhar</p>
            </div>
          </motion.div>

          {/* Info Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-between"
          >
            <div>
              <blockquote className="glass-card rounded-2xl p-6 mb-6 border-l-4 border-primary">
                <p className="text-lg italic text-muted-foreground mb-2">
                  "The future belongs to those who believe in the beauty of their dreams."
                </p>
                <cite className="text-sm text-primary font-medium">— Inspired by Aatmanirbhar Bharat</cite>
              </blockquote>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {features.map((feature, i) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card rounded-xl p-4 hover:border-primary/50 transition-colors"
                  >
                    <feature.icon className="w-8 h-8 text-primary mb-2" />
                    <h4 className="font-semibold text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="flex-1 gradient-primary hover:opacity-90 transition-all shadow-glow"
                onClick={() => window.open("https://chat.whatsapp.com/C09Cz7SvlTk2GTRHQA8ZrH", "_blank")}
              >
                <Rocket className="mr-2 h-5 w-5" />
                Join Cohort 01
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex-1 border-primary/30 hover:border-primary hover:bg-primary/10"
                onClick={() => window.open("https://atmanirbhar.hackthefuture.in/", "_blank")}
              >
                <ExternalLink className="mr-2 h-5 w-5" />
                Explore Vision
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Domains of Impact */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto"
        >
          <h3 className="text-2xl font-bold text-center mb-8">
            <Lightbulb className="inline-block w-6 h-6 text-primary mr-2" />
            Domains of Impact
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {domains.map((domain, i) => (
              <motion.div
                key={domain.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
                className="glass-card rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 transition-all"
              >
                <h4 className="font-semibold text-sm mb-1">{domain.name}</h4>
                <p className="text-xs text-muted-foreground">{domain.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AatmanirbharBatch;
