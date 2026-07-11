import { motion } from "framer-motion";
import {
  Code2,
  Brain,
  Database,
  Eye,
  MessageSquare,
  Network,
  Rocket,
  ChevronRight,
} from "lucide-react";

const modules = [
  {
    icon: Code2,
    title: "Python Fundamentals",
    duration: "Week 1-2",
    topics: ["Variables & Data Types", "Control Flow", "Functions & OOP", "Libraries (NumPy, Pandas)"],
  },
  {
    icon: Database,
    title: "Data Analysis & Visualization",
    duration: "Week 3-4",
    topics: ["Data Cleaning", "Exploratory Analysis", "Matplotlib & Seaborn", "Statistical Insights"],
  },
  {
    icon: Brain,
    title: "Machine Learning",
    duration: "Week 5-6",
    topics: ["Supervised Learning", "Unsupervised Learning", "Model Evaluation", "Feature Engineering"],
  },
  {
    icon: Network,
    title: "Deep Learning",
    duration: "Week 7-8",
    topics: ["Neural Networks", "TensorFlow & PyTorch", "CNNs & RNNs", "Transfer Learning"],
  },
  {
    icon: MessageSquare,
    title: "Natural Language Processing",
    duration: "Week 9-10",
    topics: ["Text Processing", "Sentiment Analysis", "Transformers & BERT", "Chatbot Development"],
  },
  {
    icon: Eye,
    title: "Computer Vision",
    duration: "Week 11",
    topics: ["Image Processing", "Object Detection", "Face Recognition", "OpenCV Projects"],
  },
  {
    icon: Rocket,
    title: "Capstone Project",
    duration: "Week 12",
    topics: ["End-to-End ML Pipeline", "Deployment", "Portfolio Building", "Interview Prep"],
  },
];

const Curriculum = () => {
  return (
    <section id="curriculum" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Complete <span className="text-gradient">AI/ML Curriculum</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            12-week intensive program covering everything from Python basics to deploying production ML models.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="max-w-4xl mx-auto relative">
          {/* Vertical line */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-primary/20 hidden sm:block" />

          {modules.map((module, i) => (
            <motion.div
              key={module.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative flex flex-col sm:flex-row items-start gap-4 mb-8 ${
                i % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
              }`}
            >
              {/* Icon circle */}
              <div className="absolute left-8 sm:left-1/2 transform -translate-x-1/2 z-10 hidden sm:block">
                <motion.div
                  whileHover={{ scale: 1.2 }}
                  className="w-16 h-16 rounded-full bg-card border-4 border-primary flex items-center justify-center shadow-glow"
                >
                  <module.icon className="w-7 h-7 text-primary" />
                </motion.div>
              </div>

              {/* Content card */}
              <div className={`w-full sm:w-[calc(50%-3rem)] ${i % 2 === 0 ? "sm:pr-4" : "sm:pl-4"}`}>
                <motion.div
                  whileHover={{ y: -5 }}
                  className="glass-card rounded-2xl p-6 hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="sm:hidden w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                      <module.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <span className="text-xs text-primary font-medium">{module.duration}</span>
                      <h3 className="text-lg font-bold">{module.title}</h3>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {module.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ChevronRight className="w-4 h-4 text-primary flex-shrink-0" />
                        {topic}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Curriculum;
