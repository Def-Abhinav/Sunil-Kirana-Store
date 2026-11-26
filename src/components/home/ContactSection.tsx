import React, { useState } from "react";
import {
  MapPin,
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

    const greeting = customerName.trim()
      ? `Hello from ${customerName.trim()}!`
      : "Hello Sunil Kirana Store!";
    const fullMessage = `${greeting}\n\nI have an enquiry regarding:\n${customEnquiry.trim()}\n\nPlease confirm availability and details. Thank you.`;

    window.open(getWhatsAppUrl(fullMessage), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contact" className="py-12 md:py-16 bg-white border-b border-forest-800/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fresh">
            Reach Out to Us
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-forest-950 mt-1.5 tracking-tight">
            Contact &amp; Store Location
          </h2>
          <p className="text-sm text-charcoal-700 mt-1.5 leading-relaxed">
            Have questions about item stock, bulk supplies, or store timings? Message us or visit our shop in {STORE_CONFIG.address.city}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-cream-50/70 border border-forest-800/10 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-mango-400" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider">
                  Store Address
                </h3>
                <p className="text-sm text-charcoal-800 mt-1 leading-relaxed font-normal">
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:text-forest-950 mt-2.5 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 rounded"
                >
                  <span>Open on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-cream-50/70 border border-forest-800/10 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-mango-400" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider">
                  Store Timings
                </h3>
                <p className="text-sm font-semibold text-forest-950 mt-1">
                  {STORE_CONFIG.businessHours.timing}
                </p>
                <p className="text-xs text-charcoal-700 mt-0.5">
                  {STORE_CONFIG.businessHours.days}
                </p>
                <span className="mt-2 inline-block text-[11px] font-semibold text-fresh">
                  {STORE_CONFIG.businessHours.statusText}
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-cream-50/70 border border-forest-800/10 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shrink-0">
                <span className="w-5 h-5 rounded-full bg-wa flex items-center justify-center">
                  <MessageCircle className="w-3 h-3 fill-white text-white" />
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-bold text-forest-950 uppercase tracking-wider">
                  Direct WhatsApp Enquiry
                </h3>
                <p className="text-sm text-charcoal-700 mt-1">
                  Quick stock assistance &amp; grocery orders
                </p>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 mt-3 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                >
                  <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                    <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                  <span>Start WhatsApp Conversation</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Custom WhatsApp Enquiry Box */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-7 rounded-2xl bg-cream-100 border border-forest-800/10">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white shrink-0">
                  <Send className="w-4 h-4 text-mango-400" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-forest-950">
                    Send a Quick Grocery Enquiry
                  </h3>
                  <p className="text-xs text-charcoal-700">
                    Type what you need and send it straight to our WhatsApp
                  </p>
                </div>
              </div>

              <form onSubmit={handleSendCustomEnquiry} className="space-y-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-semibold text-charcoal-900 mb-1.5"
                  >
                    Your Name (Optional)
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/15 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-white font-normal"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-notes"
                    className="block text-xs font-semibold text-charcoal-900 mb-1.5"
                  >
                    What items would you like to enquire about or order?
                  </label>
                  <textarea
                    id="enquiry-notes"
                    rows={4}
                    required
                    placeholder="Example: 5kg Aashirvaad Atta, 1kg Tata Sampann Toor Dal, 1L Amul Ghee, 1 packet Maggi..."
                    value={customEnquiry}
                    onChange={(e) => setCustomEnquiry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/15 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm text-charcoal-900 bg-white font-normal"
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full h-11 inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-forest-800 hover:bg-forest-700 active:bg-forest-900 text-white font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-1"
                  >
                    <span className="w-4 h-4 rounded-full bg-wa flex items-center justify-center">
                      <MessageCircle className="w-2.5 h-2.5 fill-white text-white" />
                    </span>
                    <span>Send Enquiry to WhatsApp</span>
                  </button>
                  <p className="text-[11px] text-center text-charcoal-700 mt-2">
                    Opens WhatsApp with your pre-filled message ready to send to Sunil Kirana Store.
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
