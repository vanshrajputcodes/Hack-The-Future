import { motion } from "framer-motion";
import { Star, Quote, MapPin } from "lucide-react";

const reviews = [
  {
    name: "Arjun Mehta",
    city: "Delhi",
    avatar: "AM",
    rating: 5,
    review: "The hands-on approach completely changed my understanding of AI. I built 3 real projects and landed a job at a top startup within 2 months of completing the course!",
    role: "Now ML Engineer at TechCorp",
  },
  {
    name: "Sneha Patel",
    city: "Ahmedabad",
    avatar: "SP",
    rating: 5,
    review: "Best investment I made for my career. The 1:1 mentorship sessions helped me understand complex concepts that I struggled with before. Vansh Sir is an amazing mentor.",
    role: "Data Scientist at FinTech Inc",
  },
  {
    name: "Rohit Kumar",
    city: "Bangalore",
    avatar: "RK",
    rating: 5,
    review: "The micro-batch model is genius. Getting personalized attention in a batch of 6 made all the difference. I went from zero coding experience to building ML models in 3 months.",
    role: "AI Developer at StartupXYZ",
  },
  {
    name: "Priya Singh",
    city: "Mumbai",
    avatar: "PS",
    rating: 5,
    review: "The placement assistance is real! The team helped me prepare for interviews, reviewed my resume, and connected me with hiring managers. Couldn't ask for more!",
    role: "ML Intern at Google",
  },
  {
    name: "Karthik Reddy",
    city: "Hyderabad",
    avatar: "KR",
    rating: 5,
    review: "Coming from a non-CS background, I was skeptical. But the curriculum is designed perfectly for beginners. Now I'm confidently working on NLP projects at my company.",
    role: "NLP Engineer at AILabs",
  },
  {
    name: "Ananya Gupta",
    city: "Pune",
    avatar: "AG",
    rating: 5,
    review: "The weekend mentor sessions were a game-changer. Having dedicated time to discuss doubts and career goals made me feel supported throughout the journey.",
    role: "Computer Vision Developer",
  },
];

const JanReviews = () => {
  return (
    <section id="reviews" className="py-20 sm:py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-sm font-medium mb-4">
            <Star className="w-4 h-4 fill-primary" />
            Previous Batch 2026 Success Stories
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            What Our <span className="text-gradient">Students Say</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Real reviews from real students who transformed their careers through Hack The Future.
          </p>
        </motion.div>

        {/* Reviews Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {reviews.map((review, i) => (
            <motion.div
              key={review.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="glass-card rounded-2xl p-6 relative group"
            >
              {/* Quote icon */}
              <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/20 group-hover:text-primary/40 transition-colors" />
              
              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(review.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>

              {/* Review text */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                "{review.review}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                  {review.avatar}
                </div>
                <div>
                  <div className="font-semibold">{review.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {review.city}
                  </div>
                  <div className="text-xs text-accent font-medium mt-0.5">{review.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 glass-card rounded-2xl p-8 max-w-4xl mx-auto"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "4.9/5", label: "Average Rating" },
              { value: "95%", label: "Completion Rate" },
              { value: "85%", label: "Got Placed" },
              { value: "100+", label: "Success Stories" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <div className="text-2xl md:text-3xl font-bold text-gradient mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default JanReviews;
