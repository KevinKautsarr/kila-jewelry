const steps = [
  { number: 1, label: "Keranjang" },
  { number: 2, label: "Pengiriman & Promo" },
  { number: 3, label: "Konfirmasi" },
];

export default function CheckoutStepper({
  activeStep,
}: {
  activeStep: 1 | 2 | 3;
}) {
  return (
    <nav
      aria-label="Tahapan checkout"
      className="mb-10 flex items-center gap-3 overflow-x-auto border-b border-white/10 pb-5 text-xs uppercase tracking-widest sm:gap-6"
    >
      {steps.map((step, index) => {
        const isCurrent = step.number === activeStep;
        const isCompleted = step.number < activeStep;
        return (
          <div key={step.number} className="flex shrink-0 items-center gap-3">
            <span
              className={`flex h-6 w-6 items-center justify-center border text-[11px] ${
                isCurrent
                  ? "border-accent bg-accent font-medium text-background"
                  : isCompleted
                    ? "border-accent/60 text-accent"
                    : "border-white/15 text-muted"
              }`}
            >
              {step.number}
            </span>
            <span
              className={
                isCurrent
                  ? "text-foreground"
                  : isCompleted
                    ? "text-accent"
                    : "text-muted"
              }
            >
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <span className="ml-1 hidden h-px w-8 bg-white/15 sm:inline-block" />
            )}
          </div>
        );
      })}
    </nav>
  );
}
