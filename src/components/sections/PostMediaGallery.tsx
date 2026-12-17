"use client";

import { useState } from "react";
import { Camera, Video, ZoomIn } from "lucide-react";
import type { Post } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";
import ImageLightbox, { type LightboxImage } from "@/components/ui/ImageLightbox";

interface PostMediaGalleryProps {
  post: Post;
}

function getEmbedUrl(url: string): { type: "iframe" | "video"; src: string } {
  const trimmed = url.trim();
  if (trimmed.includes("aparat.com/v/")) {
    const hash = trimmed.split("aparat.com/v/")[1]?.split(/[/?#]/)[0];
    if (hash) {
      return {
        type: "iframe",
        src: `https://www.aparat.com/video/video/embed/videohash/${hash}/vt/frame`,
      };
    }
  }
  if (trimmed.includes("youtube.com/watch?v=")) {
    const id = trimmed.split("v=")[1]?.split("&")[0];
    if (id) {
      return { type: "iframe", src: `https://www.youtube.com/embed/${id}` };
    }
  }
  if (trimmed.includes("youtu.be/")) {
    const id = trimmed.split("youtu.be/")[1]?.split(/[/?#]/)[0];
    if (id) {
      return { type: "iframe", src: `https://www.youtube.com/embed/${id}` };
    }
  }
  const src = trimmed.startsWith("http") || trimmed.startsWith("/") ? trimmed : getMediaUrl(trimmed);
  return { type: "video", src };
}

export default function PostMediaGallery({ post }: PostMediaGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const allVideos: { title: string; url: string; poster?: string }[] = [];
  if (post.videoUrl) {
    allVideos.push({
      title: `ویدیوی گزارش: ${post.title}`,
      url: post.videoUrl,
      poster: post.videoPoster
        ? getMediaUrl(post.videoPoster)
        : post.featuredImage
        ? getMediaUrl(post.featuredImage)
        : undefined,
    });
  }
  if (Array.isArray(post.videos)) {
    post.videos.forEach((v, i) => {
      if (v?.videoUrl) {
        allVideos.push({
          title: v.title || `ویدیوی شماره ${i + 1}`,
          url: v.videoUrl,
          poster: v.poster ? getMediaUrl(v.poster) : undefined,
        });
      }
    });
  }

  const photos = Array.isArray(post.photos)
    ? [...post.photos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const lightboxImages: LightboxImage[] = photos.map((p, idx) => ({
    url: getMediaUrl(p.image),
    alt: p.caption || `${post.title} - تصویر ${idx + 1}`,
    title: p.caption || post.title,
    caption: p.caption || undefined,
  }));

  if (allVideos.length === 0 && photos.length === 0) {
    return null;
  }

  return (
    <div className="space-y-12 mt-12">
      {/* Videos Section */}
      {allVideos.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200">
            <span className="w-1 h-5 rounded-full bg-[#c49a2c]" />
            <Video className="w-5 h-5 text-[#c49a2c]" />
            <h2 className="text-xl font-extrabold text-[#0a1628]" style={{ textShadow: "none" }}>
              گزارش ویدیویی
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allVideos.map((vid, idx) => {
              const embed = getEmbedUrl(vid.url);
              return (
                <div
                  key={`${vid.url}-${idx}`}
                  className="rounded-2xl overflow-hidden border border-gray-200 bg-[#060f1c] shadow-md"
                >
                  <div className="aspect-video w-full bg-black">
                    {embed.type === "iframe" ? (
                      <iframe
                        src={embed.src}
                        title={vid.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={embed.src}
                        poster={vid.poster}
                        controls
                        preload="metadata"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  {vid.title && (
                    <div className="px-4 py-3 text-xs sm:text-sm font-bold text-gray-200">
                      {vid.title}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Photo Gallery Section */}
      {photos.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200">
            <span className="w-1 h-5 rounded-full bg-[#c49a2c]" />
            <Camera className="w-5 h-5 text-[#c49a2c]" />
            <h2 className="text-xl font-extrabold text-[#0a1628]" style={{ textShadow: "none" }}>
              گالری تصاویر گزارش
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, idx) => {
              const url = getMediaUrl(photo.image);
              return (
                <button
                  key={photo.id || idx}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 hover:border-[#c49a2c] transition-all cursor-pointer text-right"
                >
                  <img
                    src={url}
                    alt={photo.caption || `${post.title} - ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[#060f1c]/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#c49a2c] text-[#060f1c] flex items-center justify-center shadow-lg">
                      <ZoomIn size={18} />
                    </div>
                  </div>
                  {photo.caption && (
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5">
                      <p className="text-[11px] text-white line-clamp-1">{photo.caption}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {lightboxOpen && lightboxImages.length > 0 && (
        <ImageLightbox
          images={lightboxImages}
          initialIndex={lightboxIndex}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
