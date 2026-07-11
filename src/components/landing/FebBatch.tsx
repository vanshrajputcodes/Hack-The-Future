import { motion } from "framer-motion";
import { Users, Calendar, Clock, Award, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface FebBatchProps {
  onEnrollClick: () => void;
}

const FebBatch = ({ onEnrollClick }: FebBatchProps) => {
  const totalSeats = 25;
  const filledSeats = 12;
  const remainingSeats = totalSeats - filledSeats;
  const fillPercentage = (filledSeats / totalSeats) * 100;

  const batchDetails = [
    { icon: Calendar, label: "Start Date", value: "June 15, 2026" },
    { icon: Clock, label: "Duration", value: "3 Months" },
    { icon: Users, label: "Batch Size", value: "25 Students" },
    { icon: Award, label: "Admission", value: "Test-Based" },
  ];

  const enrolledStudents = [
    { name: "Aarav S.", city: "Delhi", avatar: "AS" },
    { name: "Priya M.", city: "Mumbai", avatar: "PM" },
    { name: "Rahul K.", city: "Bangalore", avatar: "RK" },
    { name: "Ananya G.", city: "Pune", avatar: "AG" },
    { name: "Vikram T.", city: "Chennai", avatar: "VT" },
    { name: "Sneha R.", city: "Hyderabad", avatar: "SR" },
  ];

  return (
    <section id="feb-batch" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-sm font-medium mb-4">
            <AlertCircle className="w-4 h-4 text-accent" />
            Filling Fast — Only {remainingSeats} Seats Left!
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            June <span className="text-gradient">2026 Batch</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join the next batch of future-ready AI engineers. Test-based admission ensures quality learning.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Batch Info Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-8"
          >
            <h3 className="text-2xl font-bold mb-6">Batch Details</h3>
            
            <div className="space-y-6 mb-8">
              {batchDetails.map((detail, i) => (
                <motion.div
                  key={detail.label}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                    <detail.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{detail.label}</div>
                    <div className="font-semibold">{detail.value}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Seat Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Seats Filled</span>
                <span className="font-semibold text-primary">{filledSeats}/{totalSeats}</span>
              </div>
              <Progress value={fillPercentage} className="h-3" />
            </div>

            <Button
              size="lg"
              className="w-full gradient-primary hover:opacity-90 transition-all shadow-glow"
              onClick={() => window.open("https://trivia.hackthefuture.in/", "_blank")}
            >
              Take Admission Test
            </Button>
          </motion.div>

          {/* Enrolled Students Preview */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Recently Enrolled</h3>
              <span className="text-sm text-muted-foreground">{filledSeats} students</span>
            </div>

            <div className="space-y-4 mb-6">
              {enrolledStudents.map((student, i) => (
                <motion.div
                  key={student.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">
                    {student.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{student.name}</div>
                    <div className="text-xs text-muted-foreground">{student.city}</div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                </motion.div>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                +{filledSeats - enrolledStudents.length} more students enrolled
              </p>
              <Button
                variant="outline"
                size="lg"
                className="w-full border-primary/30 hover:border-primary hover:bg-primary/10"
                onClick={onEnrollClick}
              >
                Join Them — Enroll Now
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FebBatch;
