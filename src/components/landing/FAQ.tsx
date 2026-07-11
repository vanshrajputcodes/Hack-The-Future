import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What are the prerequisites for this course?",
    answer:
      "No prior programming experience is required! We start from Python basics and gradually build up to advanced AI/ML concepts. All you need is curiosity and dedication to learn.",
  },
  {
    question: "How does the test-based admission work?",
    answer:
      "To ensure quality learning, we have a simple aptitude test. It checks your logical reasoning and problem-solving ability — not coding skills. This helps us maintain batch quality and ensure everyone can keep up with the pace.",
  },
  {
    question: "What's the batch schedule like?",
    answer:
      "Classes are held Monday-Friday (2 hours each). Saturdays and Sundays are dedicated to 1:1 mentorship sessions and group discussions. Total commitment: ~15-20 hours per week including practice.",
  },
  {
    question: "Do you provide placement assistance?",
    answer:
      "Yes! We provide comprehensive placement support including resume building, mock interviews, LinkedIn optimization, and direct referrals to our hiring partner network. 85% of our students get placed within 3 months of course completion.",
  },
  {
    question: "What certificate do I get?",
    answer:
      "Upon successful completion, you receive an industry-recognized certificate from Hack The Future. It's verifiable online and includes your project portfolio links.",
  },
  {
    question: "Can I pay in EMIs?",
    answer:
      "Absolutely! We offer flexible EMI options starting from ₹3,300/month. No-cost EMI available for select bank cards. Contact us for more details.",
  },
  {
    question: "What's the refund policy?",
    answer:
      "We offer a 7-day money-back guarantee. If you're not satisfied after the first week, we'll refund your full fee — no questions asked.",
  },
  {
    question: "How is this different from free YouTube tutorials?",
    answer:
      "Great question! Unlike scattered tutorials, we provide a structured curriculum, personal mentorship, real projects, placement support, and a certificate. Plus, our micro-batch model means you're never alone in your learning journey.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Frequently Asked <span className="text-gradient">Questions</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Got questions? We've got answers. If you don't find what you're looking for, just message us!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <AccordionItem
                  value={`item-${i}`}
                  className="glass-card rounded-xl px-6 border-transparent hover:border-primary/30 transition-colors"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-5">
                    <span className="font-medium">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;
