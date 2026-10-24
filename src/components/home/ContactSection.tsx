import React, { useState } from "react";
import { 
  MapPin, 
  Phone, 
  Clock, 
  MessageCircle, 
  Send, 
  ExternalLink,
} from "lucide-react";
import { STORE_CONFIG, getWhatsAppUrl } from "../../config/storeConfig";

export const ContactSection: React.FC = () => {
  const [customEnquiry, setCustomEnquiry] = useState("");
  const [customerName, setCustomerName] = useState("");

  const handleSendCustomEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEnquiry.trim()) return;

    const greeting = customerName.trim() ? `Hello from ${customerName.trim()}!` : "Hello Sunil Kirana Store!";
    const fullMessage = `${greeting}\n\nI have an enquiry regarding:\n${customEnquiry.trim()}\n\nPlease confirm availability and details. Thank you.`;
    
    window.open(getWhatsAppUrl(fullMessage), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contact" className="py-16 md:py-24 bg-white border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-forest-800 bg-cream-100 px-3.5 py-1.5 rounded-full border border-forest-800/20 shadow-xs inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-fresh"></span>
            <span>Reach Out to Us</span>
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest-950 mt-3 tracking-tight">
            Contact & Store Location
          </h2>
          <p className="text-sm sm:text-base text-charcoal-800/80 mt-2">
            Have questions about item stock, bulk supplies, or store timings? Contact us directly or visit our shop in {STORE_CONFIG.address.city}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            {/* Address Card */}
            <div className="p-6 rounded-3xl bg-cream-50/80 border border-forest-800/15 shadow-soft-sm flex items-start gap-4">
              <div className="p-3.5 rounded-2xl bg-forest-800 text-cream-100 flex-shrink-0 shadow-xs">
                <MapPin className="w-5 h-5 text-mango-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-forest-950 uppercase tracking-wide">
                  Store Address
                </h3>
                <p className="text-sm text-charcoal-800 mt-1 leading-relaxed font-medium">
                  {STORE_CONFIG.address.line1}
                  <br />
                  {STORE_CONFIG.address.landmark}
                  <br />
                  {STORE_CONFIG.address.city}, {STORE_CONFIG.address.state} - {STORE_CONFIG.address.pincode}
                </p>
                <a
                  href={STORE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-950 mt-2.5 hover:underline"
                >
                  <span>Open on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 text-mango-500" />
                </a>
              </div>
            </div>

            {/* Business Hours */}
            <div className="p-6 rounded-3xl bg-cream-50/80 border border-forest-800/15 shadow-soft-sm flex items-start gap-4">
              <div className="p-3.5 rounded-2xl bg-forest-800 text-cream-100 flex-shrink-0 shadow-xs">
                <Clock className="w-5 h-5 text-mango-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-forest-950 uppercase tracking-wide">
                  Store Timings
                </h3>
                <p className="text-sm font-bold text-forest-950 mt-1">
                  {STORE_CONFIG.businessHours.timing}
                </p>
                <p className="text-xs text-charcoal-700 mt-0.5 font-medium">
                  {STORE_CONFIG.businessHours.days}
                </p>
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fresh-light text-forest-900 text-[11px] font-bold border border-fresh/30">
                  <span className="w-2 h-2 rounded-full bg-fresh animate-pulse"></span>
                  <span>{STORE_CONFIG.businessHours.statusText}</span>
                </div>
              </div>
            </div>

            {/* Direct Phone & WhatsApp */}
            <div className="p-6 rounded-3xl bg-cream-50/80 border border-forest-800/15 shadow-soft-sm flex items-start gap-4">
              <div className="p-3.5 rounded-2xl bg-forest-800 text-white flex-shrink-0 shadow-xs">
                <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-3.5 h-3.5 fill-white text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-forest-950 uppercase tracking-wide">
                  Direct WhatsApp Enquiry
                </h3>
                <p className="text-sm text-charcoal-700 mt-1 font-medium">
                  Instant stock assistance & grocery orders
                </p>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-3 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold shadow-soft transition-colors border border-forest-700"
                >
                  <div className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                    <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                  </div>
                  <span>Start WhatsApp Conversation</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Custom WhatsApp Enquiry Box */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-cream-100/80 border border-forest-800/15 shadow-soft-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-forest-800 flex items-center justify-center text-cream-100 shadow-xs">
                  <Send className="w-4 h-4 text-mango-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-forest-950">
                    Send a Quick Grocery Enquiry
                  </h3>
                  <span className="text-xs text-charcoal-700 font-medium">
                    Type what you need and send it straight to our WhatsApp
                  </span>
                </div>
              </div>

              <form onSubmit={handleSendCustomEnquiry} className="space-y-4">
                <div>
                  <label htmlFor="customer-name" className="block text-xs font-bold text-charcoal-900 mb-1.5">
                    Your Name (Optional):
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-white font-medium"
                  />
                </div>

                <div>
                  <label htmlFor="enquiry-notes" className="block text-xs font-bold text-charcoal-900 mb-1.5">
                    What items would you like to enquire about or order?
                  </label>
                  <textarea
                    id="enquiry-notes"
                    rows={4}
                    required
                    placeholder="Example: 5kg Aashirvaad Atta, 1kg Tata Sampann Toor Dal, 1L Amul Ghee, 1 packet Maggi..."
                    value={customEnquiry}
                    onChange={(e) => setCustomEnquiry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-white font-medium"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-bold text-sm shadow-soft transition-all border border-forest-700"
                  >
                    <div className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                      <MessageCircle className="w-3 h-3 fill-white text-white" />
                    </div>
                    <span>Send this Enquiry to WhatsApp</span>
                  </button>
                  <p className="text-[11px] text-center text-charcoal-700 font-medium mt-2">
                    Clicking opens WhatsApp with your pre-filled message ready to send to Sunil Kirana Store.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
