"use client";

import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "@/components/link";
import { useEffect, useState } from "react";
import type { Photo } from "@/lib/photos";
import { button } from "./ui";

type Props = { frames: Photo[]; founded: number; rent: string };

// The home page opener: a full-screen film of real FF21 photos with the
// headline and the way to book, there the moment the page opens. It replaced
// the scroll-to-open collage on 29 Nov 2026: visitors had to scroll before
// seeing what FF21 is, and many left first.
export function HomeHero({ frames, founded, rent }: Props) {
  // The film's later frames first show at 6, 12, 18 and 24 seconds, so their
  // photos load once the page has finished loading instead of competing with
  // the first one. Their frames are there from the start, so the cross-fade
  // timing stays in step.
  const [later, setLater] = useState(false);
  useEffect(() => {
    let idle = 0;
    const go = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(() => setLater(true), { timeout: 2500 }) : window.setTimeout(() => setLater(true), 300);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  return (
    <section className="home-hero" aria-label="Welcome to FF21">
      <div className="absolute inset-0 overflow-hidden bg-ink" aria-hidden>
        {frames.map((photo, i) => (
          <div key={photo.id} className="film-frame absolute inset-0">
            {(i === 0 || later) && (
              <Image
                src={photo.id}
                alt={photo.alt}
                fill
                sizes="(max-width: 767px) 220vw, 100vw"
                quality={90}
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : "low"}
                className="object-cover"
              />
            )}
          </div>
        ))}
        <div className="home-hero-scrim" />
      </div>

      <div className="absolute inset-x-6 bottom-[104px] md:bottom-16 md:left-12 md:right-auto md:max-w-3xl xl:left-20">
        <div className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/80 md:text-[12.5px]">
          <span aria-hidden className="door" />
          {/* The page's one h1 says what FF21 is, for search. */}
          <span>
            <h1 className="inline">Coliving &amp; PGs in Bangalore</h1> · since {founded}
          </span>
        </div>
        <p className="mt-3 text-[38px] font-extrabold leading-[40px] tracking-[-0.035em] text-white md:mt-4 md:text-[80px] md:leading-[80px]">
          Your <em className="accent">home</em> in Bangalore.
        </p>
        <p className="mt-3 max-w-xl text-[15px] leading-[23px] text-white/85 md:mt-5 md:text-[19px] md:leading-[30px]">
          Furnished rooms near the city&apos;s tech parks, with meals, WiFi and housekeeping in one rent. Rent starts from {rent} a month.
        </p>
        <div className="mt-5 flex gap-3 md:mt-8">
          <Link href="/find-my-home" className={`${button.onMediaPrimary} group flex-1 md:flex-none`}>
            Book now
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <Link href="#tours" className={`${button.onMediaGlass} flex-1 md:flex-none`}>
            <Play aria-hidden className="h-4 w-4 fill-current" />
            Watch tours
          </Link>
        </div>
      </div>
    </section>
  );
}
