"use client";

import { translate } from "@/lib/translate";

const COPIES_PER_HALF = 6;

export function AnnouncementBar() {
  const message = translate("announcement.message");

  return (
    <div className="bg-primary text-primary-foreground overflow-hidden py-2">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0" aria-hidden={half === 1}>
            {Array.from({ length: COPIES_PER_HALF }, (_, i) => (
              <span
                key={i}
                className="text-xs md:text-sm font-medium tracking-wider uppercase whitespace-nowrap pr-8"
              >
                {message}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
