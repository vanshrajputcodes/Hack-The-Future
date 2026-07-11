const companies = [
  "Google", "Microsoft", "Amazon", "Netflix", "Adobe", "Meta",
  "Apple", "Stripe", "OpenAI", "NVIDIA", "Tesla", "Oracle",
  "Uber", "Flipkart", "Atlassian",
];

const CompaniesMarquee = () => {
  return (
    <section className="py-14 border-y border-white/5 bg-background/60">
      <div className="container mx-auto px-4">
        <p className="text-center text-xs uppercase tracking-[0.25em] text-muted-foreground mb-8 font-mono">
          Where our developers are hired
        </p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          <div className="flex w-max animate-ticker">
            {[...companies, ...companies].map((c, i) => (
              <div
                key={i}
                className="px-8 sm:px-12 text-2xl sm:text-3xl font-display font-bold text-muted-foreground/70 hover:text-foreground transition-colors whitespace-nowrap"
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompaniesMarquee;