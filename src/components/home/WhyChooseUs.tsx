import React from "react";
import { ShoppingBag, MessageSquare, HeartHandshake, Layers } from "lucide-react";

export const WhyChooseUs: React.FC = () => {
  const pillars = [
    {
      icon: <ShoppingBag className="w-6 h-6 text-forest-700" />,
      title: "Everyday Grocery Essentials",
      description: "From morning tea and fresh chakki atta to evening snacks, cleaning supplies, and personal care staples.",
      accent: "bg-forest-50 border-forest-800/15",
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-fresh" />,
      title: "Convenient WhatsApp Enquiries",
      description: "Enquire directly from your smartphone. Confirm availability, ask for alternate sizes, and connect immediately.",
      accent: "bg-fresh-light border-fresh/30",
    },
    {
      icon: <HeartHandshake className="w-6 h-6 text-mango-600" />,
      title: "A Friendly Local Store",
      description: "A reliable neighbourhood kirana store that values community relationships and personalized customer attention.",
      accent: "bg-mango-50 border-mango-300",
    },
    {
      icon: <Layers className="w-6 h-6 text-tomato-400" />,
      title: "Multiple Product Categories",
      description: "Explore 15+ curated departments including grains, pulses, cooking oils, masalas, dairy, and pooja essentials.",
      accent: "bg-tomato-50 border-tomato-200",
    },
  ];

  return (
    <section id="why-us" className="py-16 md:py-24 bg-white border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-forest-800 bg-cream-100 px-3.5 py-1.5 rounded-full border border-forest-800/20 shadow-xs inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-fresh"></span>
            <span>Our Store Commitment</span>
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest-950 mt-3 tracking-tight">
            Why Choose Sunil Kirana Store
          </h2>
          <p className="text-sm sm:text-base text-charcoal-800/80 mt-2">
            Committed to providing honest quality, everyday kitchen staples, and prompt neighbourhood service.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {pillars.map((pillar, index) => (
            <div
              key={index}
              className="p-6 rounded-3xl bg-cream-50/70 border border-forest-800/15 hover:border-forest-600 hover:bg-white hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className={`w-13 h-13 rounded-2xl flex items-center justify-center mb-5 border shadow-xs ${pillar.accent}`}>
                  {pillar.icon}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-forest-950 mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-forest-800/10 text-[11px] font-bold text-forest-800 flex items-center justify-between">
                <span>Core Value</span>
                <span className="text-mango-600">0{index + 1}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
