"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Camera, Video, ArrowLeft } from "lucide-react";
import type { Album } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";

interface AlbumCardProps {
  album: Album;
  onSelect?: (album: Album) => void;
  href?: string;
  featured?: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  "media-coverage": "پوشش رسانه‌ای و خبری",
  workshop: "کارگاه و خط تولید",
  exhibition: "نمایشگاه‌های صنعتی",
  milestone: "افتخارات و دستاوردها",
  other: "رویداد سازمانی",
};

export default function AlbumCard({
  album,
  onSelect,
  href,
  featured = false,
}: AlbumCardProps) {
  const coverUrl = getMediaUrl(album.coverImage);
  const photoCount = album.photos?.length || 0;
  const videoCount =
    (album.videoUrl ? 1 : 0) +
    (Array.isArray(album.videos) ? album.videos.filter((v) => v?.videoUrl).length : 0);

  const formattedDate = (() => {
    try {
      if (!album.eventDate) return "";
      const d = new Date(album.eventDate);
      return d.toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return album.eventDate;
    }
  })();

  const categoryLabel = CATEGORY_LABELS[album.category] || "رویداد سازمانی";

  const cardContent = featured ? (
    <article className="group relative grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-gray-200/90 hover:border-[#c49a2c]/70 shadow-sm hover:shadow-xl transition-all duration-300 text-right cursor-pointer">
      {/* Cover Image (50% / 6 cols on desktop) */}
      <div className="relative lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:h-[340px] overflow-hidden bg-gray-100">
        <Image
          src={coverUrl}
          alt={album.title}
          fill
          unoptimized
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060f1c]/70 via-[#060f1c]/10 to-transparent" />

        {/* Top-Right Featured Pill */}
        <div className="absolute top-4 right-4 z-10 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#060f1c]/90 backdrop-blur-sm text-[#e0b74c] border border-[#c49a2c]/40 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c49a2c]" />
            گزارش ویژه
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-[#0a1628] shadow-sm">
            {categoryLabel}
          </span>
        </div>

        {/* Bottom Media Count Pills */}
        <div className="absolute bottom-4 right-4 left-4 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#060f1c]/85 backdrop-blur-sm text-white border border-white/15">
              <Camera size={14} className="text-[#c49a2c]" />
              <span className="tabular-nums">{photoCount.toLocaleString("fa-IR")} تصویر</span>
            </span>
            {videoCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#060f1c]/85 backdrop-blur-sm text-white border border-white/15">
                <Video size={14} className="text-[#c49a2c]" />
                <span className="tabular-nums">{videoCount.toLocaleString("fa-IR")} ویدیو</span>
              </span>
            )}
          </div>

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-black/55 backdrop-blur-sm text-gray-100 border border-white/10">
              <Calendar size={13} className="text-[#c49a2c]" />
              <span>{formattedDate}</span>
            </span>
          )}
        </div>
      </div>

      {/* Editorial Content (50% / 6 cols on desktop) */}
      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#c49a2c]">
            <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
            <span>{categoryLabel}</span>
          </div>

          <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-[#0a1628] group-hover:text-[#c49a2c] transition-colors leading-snug">
            {album.title}
          </h3>

          <p className="text-xs sm:text-sm text-gray-600 leading-loose line-clamp-4 text-justify [text-align-last:right]">
            {album.summary}
          </p>
        </div>

        <div className="pt-5 border-t border-gray-100 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#060f1c] group-hover:bg-[#c49a2c] text-white group-hover:text-[#060f1c] font-bold text-xs sm:text-sm transition-colors shadow-sm">
            <span>مشاهده گزارش و تصاویر</span>
            <ArrowLeft
              size={15}
              className="transform transition-transform group-hover:-translate-x-1 duration-300"
            />
          </span>

          {formattedDate && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-400">
              <Calendar size={13} className="text-[#c49a2c]" />
              <span>{formattedDate}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  ) : (
    <article className="group relative flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-gray-200/90 hover:border-[#c49a2c]/60 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 text-right cursor-pointer">
      {/* Cover Image Container */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100">
        <Image
          src={coverUrl}
          alt={album.title}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060f1c]/65 via-transparent to-black/15" />

        {/* Top Badges */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2 z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#0a1628] shadow-sm">
            {categoryLabel}
          </span>

          <div className="flex items-center gap-1.5">
            {videoCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold bg-[#060f1c]/85 backdrop-blur-sm text-[#e0b74c] border border-white/10">
                <Video size={12} />
                <span>{videoCount.toLocaleString("fa-IR")}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#060f1c]/85 backdrop-blur-sm text-white border border-white/10">
              <Camera size={12} className="text-[#c49a2c]" />
              <span className="tabular-nums">{photoCount.toLocaleString("fa-IR")} تصویر</span>
            </span>
          </div>
        </div>

        {/* Date at bottom of cover */}
        {formattedDate && (
          <div className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 text-[11px] text-gray-100 bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-white/10">
            <Calendar size={12} className="text-[#c49a2c]" />
            <span>{formattedDate}</span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex flex-col flex-1 p-5 sm:p-6 justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-[#0a1628] group-hover:text-[#c49a2c] transition-colors line-clamp-2 leading-relaxed">
            {album.title}
          </h3>
          <p className="mt-2.5 text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
            {album.summary}
          </p>
        </div>

        {/* Bottom CTA Action */}
        <div className="pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs sm:text-sm font-bold text-[#0a1628] group-hover:text-[#c49a2c] transition-colors">
          <span>مشاهده گزارش و تصاویر</span>
          <ArrowLeft
            size={15}
            className="text-[#c49a2c] transform transition-transform group-hover:-translate-x-1 duration-300"
          />
        </div>
      </div>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {cardContent}
      </Link>
    );
  }

  return (
    <div
      onClick={() => onSelect?.(album)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(album);
        }
      }}
      className="h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c49a2c] rounded-2xl"
    >
      {cardContent}
    </div>
  );
}
