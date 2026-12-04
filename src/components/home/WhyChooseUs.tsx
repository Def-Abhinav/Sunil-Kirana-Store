import React from "react";
import { ShoppingBag, MessageSquare, HeartHandshake, Layers } from "lucide-react";

export const WhyChooseUs: React.FC = () => {
  const pillars = [
    {
      icon: <ShoppingBag className="w-5 h-5 text-forest-800" />,
      title: "Everyday Grocery Essentials",
      description:
        "From morning tea and chakki atta to snacks, cleaning supplies, and daily personal care staples.",
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-forest-800" />,
      title: "Convenient WhatsApp Ordering",
      description:
        "Confirm item availability, ask about pack sizes, and send your cart directly from your phone.",
    },
    {
      icon: <HeartHandshake className="w-5 h-5 text-forest-800" />,
      title: "Trusted Neighbourhood Store",
      description:
        "A reliable local kirana store built on long-standing community trust and personal attention.",
    },
    {
      icon: <Layers className="w-5 h-5 text-forest-800" />,
      title: "Organised Department Aisles",
      description:
        "Browse grains, pulses, cooking oils, masalas, dairy, household essentials, and pooja items.",
    },
  ];

  return (
    <section id="why-us" className="py-12 md:py-16 bg-cream-100 border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">
            Our Store Commitment
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1.5 tracking-tight">
            Why Choose Sunil Kirana Store
          </h2>
          <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
            Honest quality, dependable kitchen staples, and prompt local service every day.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="p-6 rounded-2xl bg-white border border-line shadow-soft-sm flex flex-col"
            >
              <div className="w-10 h-10 rounded-xl bg-forest-50 border border-line flex items-center justify-center mb-4">
                {pillar.icon}
              </div>
              <h3 className="text-base font-semibold text-charcoal-900 mb-1.5 leading-snug">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
