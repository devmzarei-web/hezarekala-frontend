"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Newspaper,
  ArrowLeft,
  ArrowUpLeft,
  Calendar,
  User,
  ChevronRight,
  ChevronLeft,
  Globe,
} from "lucide-react";
import type { Post } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";

interface MediaCoverageSectionProps {
  posts: Post[];
}

const OUTLETS_PER_PAGE = 4;

function getHostnameLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return rawUrl.replace(/^https?:\/\//, "").split("/")[0] || rawUrl;
  }
}

function toPersianDigits(num: number | string): string {
  const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

export default function MediaCoverageSection({ posts }: MediaCoverageSectionProps) {
  const [activePostIdx, setActivePostIdx] = useState(0);
  const [outletPage, setOutletPage] = useState(0);

  if (!posts || posts.length === 0) {
    return null;
  }

  const activePost = posts[activePostIdx] ?? posts[0];
  const outlets = Array.isArray(activePost.mediaOutlets) ? activePost.mediaOutlets : [];
  const totalPages = Math.max(1, Math.ceil(outlets.length / OUTLETS_PER_PAGE));
  const safePage = Math.min(outletPage, totalPages - 1);
  const visibleOutlets = outlets.slice(
    safePage * OUTLETS_PER_PAGE,
    (safePage + 1) * OUTLETS_PER_PAGE
  );

  const handleSelectPost = (nextIdx: number) => {
    setActivePostIdx(nextIdx);
    setOutletPage(0);
  };

  const coverUrl = activePost.featuredImage ? getMediaUrl(activePost.featuredImage) : "";
  const publishDate = activePost.publishedAt || activePost.createdAt;
  const formattedDate = publishDate
    ? new Date(publishDate).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <section
      id="media-coverage"
      dir="rtl"
      aria-labelledby="media-coverage-heading"
      className="relative py-16 md:py-24 bg-gradient-to-b from-white via-[#f8f9fb] to-white overflow-hidden"
    >
      {/* Subtle architectural background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#c49a2c]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#0a1628]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="space-y-3 text-right">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#c49a2c]/12 border border-[#c49a2c]/35 text-[#9a7619] text-xs sm:text-sm font-bold">
              <Newspaper className="w-4 h-4 text-[#c49a2c]" aria-hidden="true" />
              <span>پوشش رسانه‌ای و اخبار</span>
            </div>

            <h2
              id="media-coverage-heading"
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0a1628] tracking-tight"
              style={{ textShadow: "none" }}
            >
              بازتاب خبری هزاره کالا در رسانه‌ها
            </h2>

            <p className="text-sm md:text-base text-gray-600 max-w-2xl leading-relaxed">
              گزارش‌ها، مصاحبه‌ها و بازتاب فعالیت‌های صنعتی شرکت هزاره کالا دانش اروند در خبرگزاری‌های معتبر کشور
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {posts.length > 1 && (
              <div className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded-full p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() =>
                    handleSelectPost((activePostIdx - 1 + posts.length) % posts.length)
                  }
                  className="w-8 h-8 rounded-full hover:bg-[#0a1628] hover:text-white text-[#0a1628] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="خبر قبلی"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-gray-600 px-1.5">
                  {toPersianDigits(activePostIdx + 1)} / {toPersianDigits(posts.length)}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectPost((activePostIdx + 1) % posts.length)}
                  className="w-8 h-8 rounded-full hover:bg-[#0a1628] hover:text-white text-[#0a1628] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="خبر بعدی"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}

            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#c49a2c]/60 bg-white hover:bg-[#0a1628] text-[#0a1628] hover:text-white hover:border-[#0a1628] text-xs sm:text-sm font-bold transition-all duration-300 shadow-xs"
            >
              <span>مشاهده همه اخبار و رسانه‌ها</span>
              <ArrowLeft
                className="w-4 h-4 text-[#c49a2c] group-hover:-translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Asymmetric 2-Column Editorial Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Right Column (~60%): Featured Dark Navy Press Card */}
          <article className="lg:col-span-7 relative flex flex-col justify-between rounded-2xl bg-[#0a1628] text-white border border-white/10 shadow-2xl shadow-[#0a1628]/15 overflow-hidden">
            {/* Top gold accent bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-l from-[#c49a2c] via-[#e5c158] to-[#c49a2c]/40 z-20" />

            {/* Industrial Gold Corner Brackets */}
            <div className="absolute top-3.5 right-3.5 w-4 h-4 border-t-2 border-r-2 border-[#c49a2c]/70 z-20 pointer-events-none" />
            <div className="absolute top-3.5 left-3.5 w-4 h-4 border-t-2 border-l-2 border-[#c49a2c]/70 z-20 pointer-events-none" />
            <div className="absolute bottom-3.5 right-3.5 w-4 h-4 border-b-2 border-r-2 border-[#c49a2c]/70 z-20 pointer-events-none" />
            <div className="absolute bottom-3.5 left-3.5 w-4 h-4 border-b-2 border-l-2 border-[#c49a2c]/70 z-20 pointer-events-none" />

            {/* Top Visual Banner (uncropped) */}
            <div className="relative w-full overflow-hidden bg-[#060f1c] flex items-center justify-center">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={activePost.title}
                  className="w-full h-auto max-h-[340px] object-contain"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-56 sm:h-64 bg-gradient-to-br from-[#060f1c] via-[#0d1f33] to-[#172c46] flex flex-col items-center justify-center relative">
                  <div
                    className="absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        "radial-gradient(#c49a2c 1px, transparent 1px)",
                      backgroundSize: "20px 20px",
                    }}
                  />
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-[#c49a2c]/15 border border-[#c49a2c]/40 flex items-center justify-center mb-3">
                    <Newspaper className="w-8 h-8 text-[#e5c158]" />
                  </div>
                  <span className="relative z-10 text-xs font-bold tracking-wider text-[#e5c158]/90">
                    هزاره کالا دانش اروند • دانیران صنعت
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0a1628]/70 to-transparent pointer-events-none" />

              <span className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c49a2c] text-[#060f1c] text-xs font-bold shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#060f1c]" />
                {activePost.spotlightTag || "بازتاب ویژه رسانه‌ای"}
              </span>
            </div>

            {/* Card Body */}
            <div className="relative z-10 p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-300">
                  {formattedDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#c49a2c]" aria-hidden="true" />
                      {formattedDate}
                    </span>
                  )}
                  {activePost.author && (
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#c49a2c]" aria-hidden="true" />
                      {activePost.author}
                    </span>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug" style={{ textShadow: "none" }}>
                  <Link
                    href={`/blog/${activePost.slug}`}
                    className="font-bold hover:text-[#e5c158] transition-colors"
                  >
                    {activePost.title}
                  </Link>
                </h3>

                {activePost.excerpt && (
                  <p className="text-sm text-gray-300/90 leading-relaxed line-clamp-3">
                    {activePost.excerpt}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <Link
                  href={`/blog/${activePost.slug}`}
                  className="group inline-flex items-center gap-2 bg-[#c49a2c] hover:bg-[#d4a82c] text-[#060f1c] px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 shadow-lg shadow-[#c49a2c]/20"
                >
                  <span>مطالعه متن کامل خبر</span>
                  <ArrowLeft
                    className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </Link>

                {outlets.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-300">
                    <Globe className="w-3.5 h-3.5 text-[#c49a2c]" aria-hidden="true" />
                    <span>منتشر شده در {toPersianDigits(outlets.length)} رسانه</span>
                  </span>
                )}
              </div>
            </div>
          </article>

          {/* Left Column (~40%): Paginated Direct News Outlet Quick-Links Panel */}
          <aside className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white border border-gray-200/80 p-5 sm:p-6 shadow-lg shadow-[#0a1628]/5">
            <div>
              {/* Panel Header */}
              <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-1 h-5 rounded-full bg-[#c49a2c]" aria-hidden="true" />
                  <h3
                    className="text-base sm:text-lg font-extrabold text-[#0a1628]"
                    style={{ textShadow: "none" }}
                  >
                    لینک مستقیم خبر در رسانه‌ها
                  </h3>
                </div>
                {outlets.length > 0 && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0a1628]/5 text-[#0a1628] text-xs font-bold">
                    {toPersianDigits(outlets.length)} رسانه
                  </span>
                )}
              </div>

              {/* Outlet Cards (4 per page) */}
              {visibleOutlets.length > 0 ? (
                <div className="space-y-3">
                  {visibleOutlets.map((outlet, idx) => {
                    const logoUrl = outlet.logo ? getMediaUrl(outlet.logo) : "";
                    const domainLabel = getHostnameLabel(outlet.url);
                    return (
                      <a
                        key={outlet.id || `${outlet.name}-${idx}`}
                        href={outlet.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-200/90 bg-white hover:border-[#c49a2c] hover:bg-[#fffdf7] hover:shadow-md hover:shadow-[#c49a2c]/10 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#0a1628] text-[#e5c158] flex items-center justify-center shrink-0 border border-[#c49a2c]/30 overflow-hidden group-hover:scale-105 transition-transform">
                            {logoUrl ? (
                              <img
                                src={logoUrl}
                                alt={outlet.name}
                                className="w-full h-full object-contain p-1 bg-white"
                                loading="lazy"
                              />
                            ) : (
                              <Newspaper className="w-4 h-4" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0a1628] group-hover:text-[#9a7619] transition-colors truncate">
                              {outlet.name}
                            </p>
                            <p
                              className="text-[11px] text-gray-500 truncate font-mono"
                              dir="ltr"
                              style={{ textAlign: "right" }}
                            >
                              {domainLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-xs font-bold text-[#9a7619] group-hover:text-[#0a1628] shrink-0 transition-colors">
                          <span className="hidden sm:inline">مشاهده خبر</span>
                          <ArrowUpLeft
                            className="w-4 h-4 text-[#c49a2c] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                            aria-hidden="true"
                          />
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center text-sm text-gray-500">
                  متن کامل این گزارش در وب‌سایت هزاره کالا منتشر شده است.
                </div>
              )}
            </div>

            {/* Compact Pagination Footer when > 4 outlets */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-gray-100">
                <span className="text-xs text-gray-500 font-medium">
                  صفحه {toPersianDigits(safePage + 1)} از {toPersianDigits(totalPages)}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOutletPage((p) => (p - 1 + totalPages) % totalPages)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-[#c49a2c] hover:bg-[#fffdf7] text-xs font-bold text-[#0a1628] transition-colors cursor-pointer"
                    aria-label="صفحه قبلی رسانه‌ها"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>قبلی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutletPage((p) => (p + 1) % totalPages)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a1628] hover:bg-[#c49a2c] text-white hover:text-[#060f1c] text-xs font-bold transition-colors cursor-pointer"
                    aria-label="صفحه بعدی رسانه‌ها"
                  >
                    <span>بعدی</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
