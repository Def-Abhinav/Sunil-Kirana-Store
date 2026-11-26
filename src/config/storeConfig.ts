/**
 * Sunil Kirana Store - Central Store Configuration
 * Developed by Rynostar Technologies (https://rynostar.xo.je)
 * 
 * NOTE FOR STORE OWNER / DEVELOPER:
 * Update the 'whatsappNumber' below with your actual business WhatsApp number.
 * Format: Country code followed by mobile number, without '+' or spaces (e.g., '919876543210' for India).
 */

export interface StoreConfig {
  name: string;
  shortName: string;
  tagline: string;
  announcementText: string;
  whatsappNumber: string; // international format without + or spaces
  displayPhone: string;
  email: string;
  address: {
    line1: string;
    landmark: string;
    city: string;
    state: string;
    pincode: string;
  };
  businessHours: {
    days: string;
    timing: string;
    statusText: string;
  };
  googleMapsUrl: string;
  developer: {
    name: string;
    website: string;
    creditText: string;
  };
}

export const STORE_CONFIG: StoreConfig = {
  name: "Sunil Kirana Store",
  shortName: "Sunil Kirana",
  tagline: "Your Everyday Essentials, Just a WhatsApp Away",
  announcementText: "Your Everyday Essentials, Just a WhatsApp Away • Enquire Directly for Stock & Availability",

  // WhatsApp number in international format without '+' or spaces
  // Default is configured for easy demonstration. Replace with actual store WhatsApp number before production launch.
  whatsappNumber: "9196215 01771",
  displayPhone: "+91 96215 01771",
  email: "[EMAIL_ADDRESS]",

  address: {
    line1: "Sunil Kirana Store",
    landmark: "Near Sabji Mandi",
    city: "Salempur",
    state: "Uttar Pradesh",
    pincode: "274509",
  },

  businessHours: {
    days: "Monday – Sunday (All 7 Days)",
    timing: "7:30 AM – 10:00 PM",
    statusText: "Open Today",
  },

  googleMapsUrl: "https://maps.google.com/?q=Sunil+Kirana+Store",

  developer: {
    name: "Rynostar Technologies",
    website: "https://rynostar.xo.je",
    creditText: "Website crafted by Rynostar Technologies",
  },
};

/**
 * Builds a valid WhatsApp click-to-chat URL.
 * Automatically handles URL encoding for safety across all mobile and desktop browsers.
 */
export function getWhatsAppUrl(customMessage?: string): string {
  const cleanNumber = STORE_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");

  const defaultMessage = `Hello ${STORE_CONFIG.name}, I would like to enquire about grocery essentials. Please share availability and details.`;
  const message = customMessage?.trim() || defaultMessage;

  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

/**
 * Builds a product-specific WhatsApp enquiry URL.
 * Example pre-filled message:
 * "Hello Sunil Kirana Store, I would like to enquire about [Product Name] ([Pack Size]). Please share availability and details."
 */
export function getProductEnquiryUrl(productName: string, packSize?: string): string {
  const packInfo = packSize ? ` (${packSize})` : "";
  const message = `Hello ${STORE_CONFIG.name}, I would like to enquire about ${productName}${packInfo}. Please share availability and details.`;
  return getWhatsAppUrl(message);
}

/**
 * Builds a multi-item enquiry URL for the "Grocery Enquiry List" (Parchi) feature.
 */
export function getMultiItemEnquiryUrl(items: Array<{ name: string; packSize?: string; quantity: number }>): string {
  if (!items || items.length === 0) {
    return getWhatsAppUrl();
  }

  const itemListFormatted = items
    .map((item, index) => `${index + 1}. ${item.name} ${item.packSize ? `[${item.packSize}]` : ""} - Qty: ${item.quantity}`)
    .join("\n");

  const message = `Hello ${STORE_CONFIG.name}, I would like to enquire about the availability of the following grocery items:\n\n${itemListFormatted}\n\nPlease confirm availability and details. Thank you!`;
  return getWhatsAppUrl(message);
}
