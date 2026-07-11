import { motion } from "framer-motion";

const Background3D = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 gradient-hero" />
      
      {/* 3D Grid effect */}
      <div className="absolute inset-0 grid-3d opacity-50" style={{ transform: 'rotateX(60deg) translateY(-50%)' }} />
      
      {/* Animated orbs */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, hsl(38 92% 50% / 0.15) 0%, transparent 70%)',
          left: '10%',
          top: '20%',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full"
        style={{
          background: 'radial-gradient(circle, hsl(174 72% 50% / 0.1) 0%, transparent 70%)',
          right: '15%',
          bottom: '30%',
        }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Floating geometric shapes */}
      <motion.div
        className="absolute w-20 h-20 border border-primary/30 rotate-45"
        style={{ left: '20%', top: '30%' }}
        animate={{
          y: [-20, 20, -20],
          rotate: [45, 90, 45],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div
        className="absolute w-16 h-16 border border-accent/20 rounded-full"
        style={{ right: '25%', top: '40%' }}
        animate={{
          y: [10, -30, 10],
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.5, 0.2],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute w-12 h-12 bg-primary/10 rotate-12"
        style={{ left: '60%', bottom: '20%' }}
        animate={{
          y: [-15, 25, -15],
          rotate: [12, -12, 12],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Radial lines */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="50"
              x2={50 + 50 * Math.cos((i * 30 * Math.PI) / 180)}
              y2={50 + 50 * Math.sin((i * 30 * Math.PI) / 180)}
              stroke="hsl(38 92% 50%)"
              strokeWidth="0.1"
            />
          ))}
        </svg>
      </div>

      {/* Particle dots */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/40 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default Background3D;
