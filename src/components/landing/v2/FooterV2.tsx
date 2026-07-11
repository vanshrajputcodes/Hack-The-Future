import { Link } from "react-router-dom";
import { Github, Instagram, Linkedin, Youtube, MessageCircle, Twitter, Zap } from "lucide-react";

const cols = [
  { title: "Learn", links: ["Courses", "Challenges", "Coding Games", "Playground", "AI Mentor"] },
  { title: "Compete", links: ["Arena", "Hackathons", "Leaderboard", "Rewards", "Tournaments"] },
  { title: "Community", links: ["Discord", "Projects", "Blogs", "Mentorship", "Events"] },
  { title: "Company", links: ["About", "Careers", "Press", "Partners", "Contact"] },
];

const FooterV2 = () => (
  <footer className="relative pt-20 pb-10 border-t border-white/5">
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
    <div className="container mx-auto px-4">
      <div className="grid lg:grid-cols-6 gap-10 mb-14">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl gradient-primary grid place-items-center shadow-soft">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg leading-none">Hack The Future</div>
              <div className="text-[10px] text-muted-foreground font-mono mt-1">learn · build · compete · win</div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-xs mb-5">
            The gamified platform turning India's developers into world-class engineers.
          </p>
          <div className="flex gap-2">
            {[
              { i: Github, h: "https://github.com" },
              { i: Twitter, h: "https://x.com" },
              { i: Linkedin, h: "https://linkedin.com/company/hackthefuture" },
              { i: Instagram, h: "https://instagram.com/ig_vanshsingh" },
              { i: Youtube, h: "https://youtube.com" },
              { i: MessageCircle, h: "https://discord.gg" },
            ].map(({ i: Icon, h }, idx) => (
              <a
                key={idx}
                href={h}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg glass-card grid place-items-center hover:text-primary transition"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="font-display font-bold text-sm mb-4">{c.title}</h4>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l}>
                  <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-muted-foreground">
        <div>
          © {new Date().getFullYear()} Hack The Future · Founded by{" "}
          <span className="text-foreground font-semibold">Vansh Raj Singh</span> ·{" "}
          <a href="https://vanshrajput.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            vanshrajput.in
          </a>
        </div>
        <div className="font-mono">
          📞 +91 7705993928 · ✉ vanshrajputbuisness@gmail.com
        </div>
      </div>
    </div>
  </footer>
);

export default FooterV2;