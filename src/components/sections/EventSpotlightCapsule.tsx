"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Video, Newspaper, ChevronRight, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Post } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";

export interface EventSpotlightCapsuleProps {
  items?: Post[];
  className?: string;
}

export default function EventSpotlightCapsule({
  items = [],
  className = "",
}: EventSpotlightCapsuleProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = items.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) return null;

  const current = items[activeIndex % count];
  const coverUrl = current.featuredImage ? getMediaUrl(current.featuredImage) : "";
  const href = `/blog/${encodeURIComponent(current.slug)}`;
  const tagText =
    current.spotlightTag ||
    (current.category === "media-coverage" ? "پوشش رسانه‌ای ویژه" : "اخبار و رویداد ویژه");
  const hasVideo = Boolean(current.videoUrl || (current.videos && current.videos.length > 0));
  const outletsCount = Array.isArray(current.mediaOutlets) ? current.mediaOutlets.length : 0;

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className={`w-full max-w-3xl mx-auto px-2 ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div
        className="relative flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 p-2.5 sm:p-2 sm:pr-4 sm:pl-3 rounded-2xl sm:rounded-full bg-[#060f1c]/90 hover:bg-[#091528]/95 border border-[#c49a2c]/30 hover:border-[#c49a2c]/70 backdrop-blur-xl shadow-2xl shadow-black/60 hover:shadow-[#c49a2c]/15 transition-all duration-300 text-right"
        style={{ fontFamily: "'IRANSansX', 'Vazirmatn', sans-serif" }}
      >
        <Link
          href={href}
          className="group flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 w-full min-w-0"
        >
          {/* Right Section: Pulsing Tag + Thumbnail + Headline */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || current.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
              className="flex items-center gap-3 w-full sm:w-auto min-w-0 flex-1"
            >
              {/* Pulsing Tag */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#c49a2c]/15 border border-[#c49a2c]/30 shrink-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c49a2c] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c49a2c]" />
                </span>
                <span className="text-[11px] font-bold text-[#e0b74c] whitespace-nowrap">
                  {tagText}
                </span>
              </div>

              {/* Thumbnail or Press Emblem */}
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-full overflow-hidden border border-[#c49a2c]/40 shrink-0 bg-[#0d1f33] flex items-center justify-center">
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt={current.title}
                    fill
                    unoptimized
                    sizes="48px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <Newspaper size={18} className="text-[#e0b74c]" />
                )}
              </div>

              {/* Headline & Mobile Tag */}
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex sm:hidden items-center gap-1.5 mb-0.5">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c49a2c] opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#c49a2c]" />
                  </span>
                  <span className="text-[10px] font-bold text-[#e0b74c]">{tagText}</span>
                  {hasVideo && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] text-red-300 bg-red-950/60 px-1.5 py-0.2 rounded">
                      <Video size={10} className="text-red-400" />
                      ویدیو
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-bold text-white group-hover:text-[#e0b74c] transition-colors truncate">
                  {current.title}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left Section: CTA */}
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10 shrink-0">
            <span className="text-[11px] sm:text-xs font-bold text-[#c49a2c] group-hover:text-white transition-colors whitespace-nowrap">
              {outletsCount > 0 ? "مشاهده گزارش و رسانه‌ها" : "مشاهده گزارش و تصاویر"}
            </span>
            <div className="w-7 h-7 rounded-full bg-[#c49a2c] text-[#060f1c] flex items-center justify-center transform transition-transform group-hover:-translate-x-1 duration-300 shadow-md">
              <ArrowLeft size={14} />
            </div>
          </div>
        </Link>

        {/* Multi-item Slider Controls */}
        {count > 1 && (
          <div className="flex items-center gap-1.5 sm:pr-2 sm:border-r border-white/10 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              className="w-6 h-6 rounded-full bg-white/5 hover:bg-[#c49a2c]/25 text-gray-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="خبر ویژه قبلی"
            >
              <ChevronRight size={13} />
            </button>
            <div className="flex items-center gap-1">
              {items.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex % count
                      ? "w-4 bg-[#c49a2c]"
                      : "w-1.5 bg-white/30 hover:bg-white/60"
                  }`}
                  aria-label={`خبر ویژه ${idx + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="w-6 h-6 rounded-full bg-white/5 hover:bg-[#c49a2c]/25 text-gray-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="خبر ویژه بعدی"
            >
              <ChevronLeft size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
