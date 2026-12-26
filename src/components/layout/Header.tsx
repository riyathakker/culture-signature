"use client";

import { AnnouncementBar } from "./AnnouncementBar";
import { Navbar } from "./Navbar";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const isAdminPage = pathname?.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isAdminPage) return null;

  return (
    <header className="fixed top-0 left-0 w-full z-40">
      <AnimatePresence>
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="h-[40px] overflow-hidden"
          >
            <AnnouncementBar />
          </motion.div>
      </AnimatePresence>
      <div className={cn("border-b shadow-sm transition-colors duration-300", scrolled ? "bg-background/70 backdrop-blur-md" : "bg-background")}>
        <Navbar />
      </div>
    </header>
  );
}
