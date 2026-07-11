import { motion } from "framer-motion";
import { Instagram, Linkedin, Award, Quote } from "lucide-react";

const Founder = () => {
  return (
    <section id="founder" className="py-20 sm:py-28 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Meet the <span className="text-gradient">Founder</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto glass-card rounded-2xl p-8 relative"
        >
          <Quote className="absolute top-6 right-6 w-12 h-12 text-primary/20" />
          
          <div className="flex flex-col items-center text-center">
            {/* Avatar placeholder */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mb-6 border-4 border-primary/30"
            >
              <span className="text-3xl font-bold text-primary">VR</span>
            </motion.div>

            <h3 className="text-2xl font-bold mb-1">Vansh Raj Singh</h3>
            <div className="flex items-center gap-2 text-primary mb-4">
              <Award className="w-4 h-4" />
              <span className="font-medium">CEO — Hack The Future</span>
            </div>

            <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl">
              Passionate about democratizing AI education in India. With a vision to create 
              practical, accessible learning experiences, Vansh founded Hack The Future to 
              bridge the gap between academic knowledge and industry requirements. His mission: 
              help 10,000 students become job-ready AI engineers by 2027.
            </p>

            <blockquote className="italic text-muted-foreground border-l-4 border-primary pl-4 mb-6">
              "The best way to learn AI is by building real things. That's exactly what we do here."
            </blockquote>

            <div className="flex items-center gap-4">
              <motion.a
                href="https://instagram.com/ig_vanshsingh"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, y: -2 }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-primary/20 transition-colors"
              >
                <Instagram className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">@ig_vanshsingh</span>
              </motion.a>
              <motion.a
                href="https://linkedin.com/in/vanshrajsingh"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, y: -2 }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-primary/20 transition-colors"
              >
                <Linkedin className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">LinkedIn</span>
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Founder;
