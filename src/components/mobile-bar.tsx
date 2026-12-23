"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/site";
import { TrackedLink } from "./tracked-link";
import { WhatsAppIcon } from "./whatsapp-icon";

// Phones keep the two main actions within thumb reach: Find my home big and
// bold, WhatsApp a round button beside it with its own logo and green
// (Madhvik, 28 Oct and 23 Dec 2026). Home pages show their own booking bar instead.
export function MobileBar() {
  const pathname = usePathname();
  if (/^\/properties\/[^/]+$/.test(pathname)) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-surface px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_28px_rgb(23_43_45/0.1)] md:hidden">
      <div className="flex gap-2">
        <TrackedLink
          event="whatsapp_click"
          params={{ placement: "mobile_bar", page: pathname }}
          href={whatsappLink("Hi FF21! I'd like to know more about your homes.")}
          aria-label="WhatsApp FF21"
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-whatsapp text-white shadow-md"
        >
          <WhatsAppIcon className="h-7 w-7" />
        </TrackedLink>
        <Link href="/find-my-home" className="flex h-14 flex-1 items-center justify-center rounded-full bg-blue text-[17px] font-extrabold tracking-[-0.01em] text-on-blue shadow-md">
          Find my home
        </Link>
      </div>
    </div>
  );
}
