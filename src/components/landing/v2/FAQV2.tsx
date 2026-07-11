import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Do I need prior coding experience?", a: "No. We have tracks from total beginner to advanced. The platform auto-personalises your path." },
  { q: "How do weekly cash prizes work?", a: "Every Monday the leaderboard resets. Top 10 win cash via UPI, top 50 win Pro subscriptions, top 1% get internship referrals." },
  { q: "Are certificates accepted by companies?", a: "Yes. Our certificates are verifiable, blockchain-backed and accepted by 300+ hiring partners." },
  { q: "Can I cancel anytime?", a: "Yes — Pro is monthly, cancel in one click. The Cohort program has a 7-day refund window." },
  { q: "Is the mobile app available?", a: "iOS and Android apps launch Q3 2026. Until then the web app is fully responsive and PWA-installable." },
];

const FAQV2 = () => (
  <section id="faq" className="py-24 sm:py-32">
    <div className="container mx-auto px-4 max-w-3xl">
      <div className="text-center mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-cyan font-mono mb-3">FAQ</p>
        <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Questions, answered.
        </h2>
      </div>
      <div className="glass-card rounded-3xl p-2 sm:p-4">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-white/5">
              <AccordionTrigger className="text-left font-display font-semibold text-base sm:text-lg hover:no-underline px-4">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground px-4 pb-4">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  </section>
);

export default FAQV2;