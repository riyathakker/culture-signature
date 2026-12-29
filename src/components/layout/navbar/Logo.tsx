import Image from "next/image";
import Link from "next/link";

import { translate } from "@/lib/translate";
export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-1 min-w-0 transition-all duration-500 group"
    >
      <div className="relative w-10 h-10 md:w-12 md:h-12 shrink-0 overflow-hidden [filter:invert(1)_sepia(1)_saturate(4)_hue-rotate(320deg)]">
        <Image src="/Logo_new.png" alt={translate("common.brandName")} fill sizes="48px" className="object-contain" style={{ filter: "brightness(0.8)" }} />
      </div>
      <span className="text-lg sm:text-2xl text-primary font-heading tracking-tighter uppercase truncate group-hover:text-primary transition-colors">
        {translate("common.brandName")}
      </span>
    </Link>
  );
}
