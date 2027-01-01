import { Plus } from "lucide-react";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { faqs } from "@/lib/data/faq";

export function Faq() {
  return (
    <section aria-labelledby="faq-title" data-reveal="sheet" className="sheet bg-alt">
      <div className="wrap section-y grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <SplitHeading id="faq-title" text="Good to know." className="h2" />
        <div className="border-t border-control">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="faq" data-reveal="rise">
              <summary>
                <h3 className="text-lg font-bold leading-snug">{question}</h3>
                <Plus aria-hidden="true" size={22} strokeWidth={2} className="faq__icon" />
              </summary>
              <p className="max-w-[60ch] pb-6 pr-10 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
