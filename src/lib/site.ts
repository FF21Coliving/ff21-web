// Facts carried over from ff21.in (checked 15 Oct 2026). The owner's legal
// name confirmed by Madhvik on 24 Oct 2026 (it matches the domain's records).
export const site = {
  name: "FF21 Coliving",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ff21.in",
  description:
    "Furnished coliving rooms with food, WiFi and housekeeping across Bangalore. Zero deposit option. Visits every day, 9am to 8pm.",
  email: "sales@ff21.in",
  // Calls go to the office line; WhatsApp is a separate number.
  phone: "+918031338880",
  phoneDisplay: "+91 80313 38880",
  // For now (30 Dec 2026): the usual number, +91 93531 62534, has a fault in
  // its bot flow. Put it back here once that is fixed.
  whatsappDisplay: "+91 86181 09589",
  whatsapp: "918618109589",
  instagram: "https://www.instagram.com/ff21_in/",
  facebook: "https://www.facebook.com/FF21INDIA",
  linkedin: "https://www.linkedin.com/company/sherwood-longstay-pvt-ltd/",
  youtube: "https://www.youtube.com/@ff21india",
  // FFers who have lived at FF21 so far, from the team on 24 Oct 2026.
  residents: 12559,
  owner: "Sherwood Longstay Pvt Ltd",
  address: "672, Ferns Paradise, Bangalore 560037",
  founded: 2017,
  visitHours: "9am to 8pm, every day",
};

export const prices = {
  // The lowest starting rent across the homes, ₹14,000 a month per person,
  // all inclusive (FF21 WFD and PODS). Each home's own starting rent is its
  // `from` in properties.ts; a test keeps this the lowest of them. The site
  // never names a top price.
  rentFrom: 14000,
  bookingAmount: 6000,
  moveOutCharge: 2999,
};

export const terms = [
  { label: "Booking amount", value: "₹6,000, non-refundable" },
  { label: "Deposit", value: "Zero deposit against a rental guarantee, or 2 months' rent" },
  { label: "Minimum stay", value: "3 months from check-in" },
  { label: "Notice to vacate", value: "30 days" },
  // "(Room Maintenance Cost)" added at FF21's request, 26 Nov 2026.
  { label: "Move-out charge (Room Maintenance Cost)", value: "₹2,999 + GST" },
  { label: "Refunds", value: "Within 90 working days" },
];

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

// The lowest starting rent, "₹14,000", for copy about FF21 as a whole. Copy
// always puts "from" or "starts from" before it, never a plain "costs".
export const rent = inr(prices.rentFrom);
