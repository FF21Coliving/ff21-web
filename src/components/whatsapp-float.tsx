"use client";

import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/site";
import { TrackedLink } from "./tracked-link";
import { WhatsAppIcon } from "./whatsapp-icon";

// WhatsApp, always on screen, on every page (Madhvik, 23 Dec 2026). Where a
// bar already sits at the bottom of the screen, this keeps clear of it:
// - most pages: the phone bar has its own WhatsApp button, so this starts at md
// - a home's page: above the booking bar, which shows below lg
// - the form: its bar has the button below lg, so it never covers a field
// The not-found page has no phone bar, so it adds its own (place).
export function WhatsAppFloat({ place }: { place?: string }) {
  const pathname = usePathname();
  const spot =
    place ??
    (pathname === "/find-my-home"
      ? "bottom-8 right-8 hidden lg:grid"
      : /^\/properties\/[^/]+$/.test(pathname)
        ? "bottom-[calc(max(12px,env(safe-area-inset-bottom))+76px)] right-4 grid lg:bottom-6 lg:right-6"
        : pathname === "/thank-you"
          ? "bottom-[max(16px,env(safe-area-inset-bottom))] right-4 grid lg:bottom-8 lg:right-8"
          : "bottom-6 right-6 hidden md:grid");

  return (
    <TrackedLink
      event="whatsapp_click"
      params={{ placement: "floating", page: pathname }}
      href={whatsappLink("Hi FF21! I'd like to know more about your homes.")}
      aria-label="WhatsApp FF21"
      className={`fixed z-40 h-14 w-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg transition-transform hover:scale-105 ${spot}`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </TrackedLink>
  );
}
