"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpLeft,
  Calendar,
  User,
  Newspaper,
  Camera,
  Video,
  Globe,
  Folder,
} from "lucide-react";
import type { Post } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";

interface BlogHubViewProps {
  posts: Post[];
}

const CATEGORY_LABELS: Record<string, string> = {
  "media-coverage": "بازتاب در رسانه‌ها",
  events: "رویدادها و بازدیدها",
  news: "اخبار شرکت",
  technical: "مقالات فنی",
  centrifugal: "پمپ سانتریفیوژ",
  piston: "پمپ پیستونی",
  gear: "پمپ دنده‌ای",
  maintenance: "نگهداری و تعمیرات",
};

const FILTER_TABS = [
  { key: "all", label: "همه مطالب" },
  { key: "media-coverage", label: "بازتاب در رسانه‌ها", highlight: true },
  { key: "events", label: "رویدادها و بازدیدها" },
  { key: "news", label: "اخبار شرکت" },
  { key: "technical", label: "مقالات فنی" },
];

const TECHNICAL_CATEGORIES = new Set([
  "technical",
  "centrifugal",
  "piston",
  "gear",
  "maintenance",
]);

function toPersianDigits(num: number | string): string {
  const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

export default function BlogHubView({ posts }: BlogHubViewProps) {
  const [activeTab, setActiveTab] = useState("all");

  const filteredPosts = useMemo(() => {
    if (activeTab === "all") return posts;
    if (activeTab === "technical") {
      return posts.filter((p) => p.category && TECHNICAL_CATEGORIES.has(p.category));
    }
    return posts.filter((p) => p.category === activeTab);
  }, [posts, activeTab]);

  const featuredPost = filteredPosts[0] ?? null;
  const remainingPosts = filteredPosts.slice(1);

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-[#f8f9fb] via-white to-white" dir="rtl">
      <div className="w-full px-4 sm:px-6 md:px-10 lg:px-16 max-w-7xl mx-auto">
        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-10"
          role="tablist"
          aria-label="فیلتر دسته‌بندی اخبار و مقالات"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#c49a2c] text-[#060f1c] shadow-md shadow-[#c49a2c]/25"
                    : "bg-white text-[#0a1628] border border-gray-200 hover:border-[#c49a2c]/60 hover:bg-[#fffdf7]"
                }`}
              >
                {tab.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-[#c49a2c]" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-xs">
            <div className="w-16 h-16 bg-[#0a1628]/5 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Folder size={28} className="text-[#c49a2c]" />
            </div>
            <h2 className="text-xl font-bold text-[#0a1628] mb-2" style={{ textShadow: "none" }}>
              مطلبی در این دسته‌بندی یافت نشد
            </h2>
            <p className="text-sm text-gray-500">
              به زودی اخبار، گزارش‌ها و مقالات جدید در این بخش منتشر خواهد شد.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Press / Editorial Spotlight Card */}
            {featuredPost && (() => {
              const coverUrl = featuredPost.featuredImage
                ? getMediaUrl(featuredPost.featuredImage)
                : "";
              const outlets = Array.isArray(featuredPost.mediaOutlets)
                ? featuredPost.mediaOutlets
                : [];
              const previewOutlets = outlets.slice(0, 4);
              const extraOutlets = Math.max(0, outlets.length - 4);
              const publishDate = featuredPost.publishedAt || featuredPost.createdAt;
              const categoryLabel = featuredPost.category
                ? CATEGORY_LABELS[featuredPost.category] || featuredPost.category
                : "خبر ویژه";

              return (
                <article className="group rounded-2xl bg-white border border-[#c49a2c]/30 shadow-xl shadow-[#0a1628]/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                  {/* Right: Cover Image or Branded Editorial Banner (zero cropping) */}
                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="lg:col-span-6 relative bg-[#060f1c] overflow-hidden flex items-center justify-center min-h-[220px]"
                  >
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={featuredPost.title}
                        className="w-full h-auto max-h-[380px] object-contain group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full min-h-[260px] bg-gradient-to-br from-[#060f1c] via-[#0d1f33] to-[#1a3150] flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#c49a2c]/15 border border-[#c49a2c]/40 flex items-center justify-center mb-3">
                          <Newspaper className="w-8 h-8 text-[#e5c158]" />
                        </div>
                        <span className="text-xs font-bold text-[#e5c158]">
                          بازتاب خبری هزاره کالا دانش اروند
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3.5 right-3.5 bg-[#c49a2c] text-[#060f1c] text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {categoryLabel}
                    </span>
                  </Link>

                  {/* Left: Editorial Summary & Outlet Pills */}
                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        {publishDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={13} className="text-[#c49a2c]" />
                            {new Date(publishDate).toLocaleDateString("fa-IR")}
                          </span>
                        )}
                        {outlets.length > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#c49a2c]/15 text-[#9a7619] font-bold">
                            <Globe size={12} />
                            منتشر شده در {toPersianDigits(outlets.length)} خبرگزاری معتبر
                          </span>
                        )}
                      </div>

                      <h2
                        className="text-xl sm:text-2xl font-bold text-[#0a1628] leading-snug"
                        style={{ textShadow: "none" }}
                      >
                        <Link
                          href={`/blog/${featuredPost.slug}`}
                          className="font-bold hover:text-[#c49a2c] transition-colors"
                        >
                          {featuredPost.title}
                        </Link>
                      </h2>

                      {featuredPost.excerpt && (
                        <p className="text-sm sm:text-base text-gray-600 leading-relaxed line-clamp-3">
                          {featuredPost.excerpt}
                        </p>
                      )}

                      {/* Direct Clickable Media Outlet Pills */}
                      {previewOutlets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {previewOutlets.map((outlet, idx) => (
                            <a
                              key={outlet.id || idx}
                              href={outlet.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f8f9fb] hover:bg-[#0a1628] text-[#0a1628] hover:text-white border border-gray-200 hover:border-[#0a1628] text-xs font-bold transition-colors"
                            >
                              <span>{outlet.name}</span>
                              <ArrowUpLeft size={12} className="text-[#c49a2c]" />
                            </a>
                          ))}
                          {extraOutlets > 0 && (
                            <Link
                              href={`/blog/${featuredPost.slug}#media-sources`}
                              className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#c49a2c]/15 text-[#9a7619] hover:bg-[#c49a2c] hover:text-[#060f1c] text-xs font-bold transition-colors"
                            >
                              +{toPersianDigits(extraOutlets)} رسانه دیگر
                            </Link>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <Link
                        href={`/blog/${featuredPost.slug}`}
                        className="inline-flex items-center gap-2 bg-[#0a1628] hover:bg-[#c49a2c] text-white hover:text-[#060f1c] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors"
                      >
                        <span>مطالعه متن کامل گزارش</span>
                        <ArrowLeft size={15} />
                      </Link>
                      {featuredPost.author && (
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-500">
                          <User size={13} className="text-[#c49a2c]" />
                          {featuredPost.author}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })()}

            {/* Remaining Editorial Cards 3-Column Grid */}
            {remainingPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {remainingPosts.map((post) => {
                  const coverUrl = post.featuredImage ? getMediaUrl(post.featuredImage) : "";
                  const publishDate = post.publishedAt || post.createdAt;
                  const categoryLabel = post.category
                    ? CATEGORY_LABELS[post.category] || post.category
                    : "مقاله";
                  const photosCount = Array.isArray(post.photos) ? post.photos.length : 0;
                  const hasVideo = Boolean(
                    post.videoUrl || (Array.isArray(post.videos) && post.videos.length > 0)
                  );
                  const outletsCount = Array.isArray(post.mediaOutlets)
                    ? post.mediaOutlets.length
                    : 0;

                  return (
                    <article key={post.id} className="h-full">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="group h-full flex flex-col bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-[#c49a2c]/40 transition-all duration-300"
                      >
                        <div className="relative aspect-[16/10] w-full bg-[#060f1c] overflow-hidden shrink-0">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={post.title}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-[#060f1c] via-[#0d1f33] to-[#1a3150] flex items-center justify-center">
                              <Newspaper className="w-10 h-10 text-[#c49a2c]/60" />
                            </div>
                          )}

                          <span className="absolute top-3.5 right-3.5 bg-[#c49a2c] text-[#060f1c] text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                            {categoryLabel}
                          </span>

                          {(photosCount > 0 || hasVideo || outletsCount > 0) && (
                            <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                              {outletsCount > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-[#e5c158] text-[10px] font-bold backdrop-blur-sm">
                                  <Globe size={11} />
                                  {toPersianDigits(outletsCount)} رسانه
                                </span>
                              )}
                              {photosCount > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold backdrop-blur-sm">
                                  <Camera size={11} />
                                  {toPersianDigits(photosCount)}
                                </span>
                              )}
                              {hasVideo && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600/85 text-white text-[10px] font-bold backdrop-blur-sm">
                                  <Video size={11} />
                                  ویدیو
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3 text-xs text-gray-500 mb-2.5">
                              {publishDate && (
                                <time
                                  dateTime={publishDate}
                                  className="inline-flex items-center gap-1"
                                >
                                  <Calendar size={12} className="text-[#c49a2c]" />
                                  {new Date(publishDate).toLocaleDateString("fa-IR")}
                                </time>
                              )}
                            </div>

                            <h3
                              className="text-base sm:text-lg font-extrabold text-[#0a1628] mb-2 group-hover:text-[#c49a2c] transition-colors line-clamp-2 leading-snug"
                              style={{ textShadow: "none" }}
                            >
                              {post.title}
                            </h3>

                            {post.excerpt && (
                              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed line-clamp-2">
                                {post.excerpt}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-[#9a7619] group-hover:text-[#0a1628] font-bold text-xs sm:text-sm pt-3 border-t border-gray-100">
                            <span>ادامه مطلب</span>
                            <ArrowLeft
                              size={14}
                              className="group-hover:-translate-x-1 transition-transform"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
