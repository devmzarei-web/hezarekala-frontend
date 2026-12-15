"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { ArrowRight, Calendar, Camera, Video, Maximize2, Play } from "lucide-react";
import type { Album } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";
import RichTextRenderer, { hasRichTextContent } from "@/components/ui/RichTextRenderer";

interface AlbumDetailProps {
  album: Album;
  onBack: () => void;
  onPhotoClick: (photoIndex: number) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  "media-coverage": "پوشش رسانه‌ای و خبری",
  workshop: "کارگاه و خط تولید",
  exhibition: "نمایشگاه‌های صنعتی",
  milestone: "افتخارات و دستاوردها",
  other: "رویداد سازمانی",
};

export default function AlbumDetail({
  album,
  onBack,
  onPhotoClick,
}: AlbumDetailProps) {
  const coverUrl = getMediaUrl(album.coverImage);
  const photos = album.photos || [];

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

  const resolveVideoUrl = (rawUrl?: string | null): string => {
    if (!rawUrl) return "";
    if (rawUrl.startsWith("http")) return rawUrl;
    if (rawUrl.startsWith("/media/")) {
      return `https://cms.hezarehkala.ir${rawUrl}`;
    }
    return rawUrl;
  };

  const allVideos = useMemo(() => {
    const list: {
      id: string;
      title: string;
      url: string;
      posterUrl: string;
    }[] = [];

    if (album.videoUrl) {
      const posterUrl = album.videoPoster
        ? getMediaUrl(album.videoPoster)
        : coverUrl;
      list.push({
        id: "video-main",
        title: "گزارش اصلی رویداد",
        url: resolveVideoUrl(album.videoUrl),
        posterUrl,
      });
    }

    if (Array.isArray(album.videos)) {
      album.videos.forEach((item, idx) => {
        if (!item?.videoUrl) return;
        const posterUrl = item.poster ? getMediaUrl(item.poster) : coverUrl;
        list.push({
          id: item.id || `video-${idx}`,
          title:
            item.title ||
            `بخش ${(idx + (album.videoUrl ? 2 : 1)).toLocaleString("fa-IR")} - گزارش ویدیویی`,
          url: resolveVideoUrl(item.videoUrl),
          posterUrl,
        });
      });
    }

    return list;
  }, [album, coverUrl]);

  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  const hasRichText = hasRichTextContent(album.content);
  const legacyParagraphs = (album.description || "")
    .replace(/\r\n/g, "\n")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="w-full text-right space-y-10">
      {/* Top Back Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#060f1c] text-[#0a1628] hover:text-white border border-gray-200 hover:border-[#060f1c] shadow-sm transition-all cursor-pointer font-bold text-xs sm:text-sm group"
        >
          <ArrowRight
            size={16}
            className="text-[#c49a2c] transform transition-transform group-hover:translate-x-1"
          />
          <span>بازگشت به فهرست آلبوم‌ها و رویدادها</span>
        </button>

        <div className="flex items-center gap-2.5 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 font-semibold text-[#0a1628]">
            <Camera size={14} className="text-[#c49a2c]" />
            <span>{photos.length.toLocaleString("fa-IR")} تصویر</span>
          </span>
          {allVideos.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 font-semibold text-[#0a1628]">
              <Video size={14} className="text-[#c49a2c]" />
              <span>
                {allVideos.length === 1
                  ? "۱ ویدیو"
                  : `${allVideos.length.toLocaleString("fa-IR")} ویدیو`}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Album Header & Editorial Story Card (Light Corporate Surface) */}
      <div className="relative rounded-2xl overflow-hidden bg-white border border-gray-200/90 shadow-sm p-6 sm:p-8 md:p-10">
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#060f1c] text-[#e0b74c]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c49a2c]" />
            {CATEGORY_LABELS[album.category] || "رویداد"}
          </span>
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200/80">
              <Calendar size={13} className="text-[#c49a2c]" />
              <span>{formattedDate}</span>
            </span>
          )}
        </div>

        <div className="max-w-4xl">
          <h1 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-black text-[#0a1628] leading-[1.5] mb-5">
            {album.title}
          </h1>

          {/* Lead / Summary */}
          <p className="text-base sm:text-lg text-gray-700 leading-[2.1] font-medium border-r-[3px] border-[#c49a2c] pr-4 sm:pr-5">
            {album.summary}
          </p>
        </div>

        {(hasRichText || legacyParagraphs.length > 0) && (
          <div className="mt-8 pt-8 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
              <h2 className="text-xs sm:text-sm font-extrabold text-[#c49a2c] tracking-wide">
                شرح و گزارش تفصیلی رویداد
              </h2>
            </div>

            <article className="max-w-4xl text-sm sm:text-[15px] md:text-base">
              {hasRichText ? (
                <RichTextRenderer content={album.content} />
              ) : (
                legacyParagraphs.map((para, idx) => (
                  <p key={idx} className="mb-5 text-gray-700 leading-[2] text-justify">
                    {para}
                  </p>
                ))
              )}
            </article>
          </div>
        )}
      </div>

      {/* Video Cinema Theater (Contained, Balanced 2-Column Layout) */}
      {allVideos.length > 0 && (
        <div className="rounded-2xl overflow-hidden bg-[#060f1c] text-white border border-[#c49a2c]/25 shadow-lg p-5 sm:p-6 relative">
          <div className="absolute top-0 right-0 w-56 h-56 bg-[#c49a2c]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10 flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center text-[#c49a2c]">
                  <Video size={16} />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#c49a2c] block">
                    گزارش ویدیویی رویداد
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-white">
                    {allVideos[activeVideoIndex]?.title || "ویدیو و گزارش تصویری رویداد"}
                  </h2>
                </div>
              </div>
              {allVideos.length > 1 && (
                <span className="text-xs bg-white/[0.08] border border-[#c49a2c]/30 text-[#e0b74c] px-3 py-1 rounded-full font-bold">
                  ویدیو {(activeVideoIndex + 1).toLocaleString("fa-IR")} از{" "}
                  {allVideos.length.toLocaleString("fa-IR")}
                </span>
              )}
            </div>

            {allVideos.length > 1 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Active Video Player (Contained 7 cols) */}
                <div className="lg:col-span-7 relative w-full aspect-video max-h-[380px] rounded-xl overflow-hidden bg-black shadow-xl border border-white/10">
                  <video
                    key={allVideos[activeVideoIndex]?.url}
                    controls
                    playsInline
                    poster={allVideos[activeVideoIndex]?.posterUrl}
                    className="w-full h-full object-contain bg-black"
                  >
                    <source src={allVideos[activeVideoIndex]?.url} type="video/mp4" />
                    مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
                  </video>
                </div>

                {/* Vertical Playlist Beside Video (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pl-1">
                  <p className="text-xs text-gray-400 font-semibold mb-0.5">
                    فهرست ویدیوهای این گزارش ({allVideos.length.toLocaleString("fa-IR")} بخش):
                  </p>
                  {allVideos.map((vid, idx) => {
                    const isActive = idx === activeVideoIndex;
                    return (
                      <button
                        key={vid.id || idx}
                        type="button"
                        onClick={() => setActiveVideoIndex(idx)}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                          isActive
                            ? "bg-white/[0.1] border-[#c49a2c] text-white shadow-md"
                            : "bg-white/[0.03] border-white/10 hover:border-white/25 text-gray-300 hover:text-white"
                        }`}
                      >
                        <div className="relative w-14 h-10 rounded-lg overflow-hidden shrink-0 bg-black/60 border border-white/10 flex items-center justify-center">
                          <Image
                            src={vid.posterUrl}
                            alt={vid.title}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-cover object-[50%_20%] opacity-65"
                          />
                          <Play
                            size={14}
                            className={`relative z-10 ${isActive ? "text-[#c49a2c]" : "text-white"}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold leading-snug line-clamp-2">{vid.title}</p>
                          <span
                            className={`text-[11px] block mt-0.5 ${
                              isActive ? "text-[#e0b74c]" : "text-gray-400"
                            }`}
                          >
                            {isActive ? "در حال پخش" : "کلیک جهت پخش"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Single Video Centered & Contained */
              <div className="max-w-3xl mx-auto relative w-full aspect-video max-h-[420px] rounded-xl overflow-hidden bg-black shadow-xl border border-white/10">
                <video
                  key={allVideos[0]?.url}
                  controls
                  playsInline
                  poster={allVideos[0]?.posterUrl}
                  className="w-full h-full object-contain bg-black"
                >
                  <source src={allVideos[0]?.url} type="video/mp4" />
                  مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
                </video>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Photos Grid Section (Light Corporate Grid) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
            <h2 className="text-lg sm:text-xl font-black text-[#0a1628]">
              تصاویر و مستندات رویداد
            </h2>
            <span className="text-xs bg-[#060f1c] text-[#e0b74c] px-2.5 py-0.5 rounded-full font-bold">
              {photos.length.toLocaleString("fa-IR")} عکس
            </span>
          </div>
          <p className="text-xs text-gray-500">
            برای بزرگ‌نمایی و مشاهده با جزئیات کامل روی هر تصویر کلیک کنید
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {photos.map((photo, index) => {
            const photoUrl = getMediaUrl(photo.image);
            const caption = photo.caption || `تصویر ${index + 1} از رویداد ${album.title}`;

            return (
              <div
                key={photo.id || index}
                onClick={() => onPhotoClick(index)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onPhotoClick(index);
                  }
                }}
                className="group relative flex flex-col rounded-xl overflow-hidden bg-white border border-gray-200/90 hover:border-[#c49a2c]/60 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c49a2c]"
              >
                {/* Photo Container */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100">
                  <Image
                    src={photoUrl}
                    alt={caption}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060f1c]/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Photo Index Badge */}
                  <span className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#060f1c]/80 backdrop-blur-sm text-[#e0b74c] border border-white/10">
                    {(index + 1).toLocaleString("fa-IR")} / {photos.length.toLocaleString("fa-IR")}
                  </span>

                  {/* Hover Zoom Icon */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-9 h-9 rounded-full bg-[#c49a2c] text-[#060f1c] flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                      <Maximize2 size={15} />
                    </div>
                  </div>
                </div>

                {/* Caption Bar */}
                {photo.caption && (
                  <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-center bg-white">
                    <p className="text-[11px] sm:text-xs font-medium text-gray-700 group-hover:text-[#0a1628] transition-colors leading-relaxed line-clamp-2">
                      {photo.caption}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
