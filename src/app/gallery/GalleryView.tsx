"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Grid,
  Layers,
  ArrowUpLeft,
  ZoomIn,
  Package,
  Wrench,
  Building2,
  Users,
  Image as ImageIcon,
  Sparkles,
  X,
  Tag,
  BookOpen,
  Camera,
} from "lucide-react";
import type { Album } from "@/payload-types";
import { getMediaUrl } from "@/lib/media";
import AlbumCard from "@/components/sections/AlbumCard";
import AlbumDetail from "@/components/sections/AlbumDetail";
import ImageLightbox, { type LightboxImage } from "@/components/ui/ImageLightbox";

export interface UnifiedGalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  thumbnailUrl?: string;
  category: string;
  categoryLabel: string;
  sourceTitle?: string;
  sourceLink?: string;
  sourceType?: "product" | "project" | "gallery" | "album" | "general";
  alt?: string;
  caption?: string;
}

interface GalleryViewProps {
  albums?: Album[];
  items?: UnifiedGalleryItem[];
  initialAlbumSlug?: string | null;
}

const CATEGORY_ICON_MAP: Record<
  string,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  all: ImageIcon,
  products: Package,
  centrifugal: Package,
  piston: Package,
  gear: Package,
  multistage: Package,
  workshop: Wrench,
  projects: Building2,
  company: Users,
  team: Users,
  "media-coverage": Camera,
  other: Sparkles,
};

const ALBUM_CATEGORY_FILTERS = [
  { key: "all", label: "همه آلبوم‌ها" },
  { key: "media-coverage", label: "پوشش رسانه‌ای و خبری" },
  { key: "workshop", label: "کارگاه و خط تولید" },
  { key: "exhibition", label: "نمایشگاه‌ها" },
  { key: "milestone", label: "افتخارات و دستاوردها" },
];

export default function GalleryView({
  albums = [],
  items = [],
  initialAlbumSlug = null,
}: GalleryViewProps) {
  const [activeMainTab, setActiveMainTab] = useState<"albums" | "all-photos">(
    albums.length > 0 ? "albums" : "all-photos"
  );
  const [selectedAlbumSlug, setSelectedAlbumSlug] = useState<string | null>(initialAlbumSlug);

  // Album category filter and search
  const [albumCategory, setAlbumCategory] = useState<string>("all");
  const [albumSearch, setAlbumSearch] = useState<string>("");

  // All-photos archive filter and view state
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "sections">("grid");

  // Lightbox state
  const [lightboxImages, setLightboxImages] = useState<LightboxImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const selectedAlbum = useMemo(() => {
    if (!selectedAlbumSlug) return null;
    return albums.find((a) => a.slug === selectedAlbumSlug) ?? null;
  }, [albums, selectedAlbumSlug]);

  const handleSelectAlbum = (album: Album) => {
    setSelectedAlbumSlug(album.slug);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("album", album.slug);
      url.searchParams.delete("tab");
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 280, behavior: "smooth" });
    }
  };

  const handleBackToAlbums = () => {
    setSelectedAlbumSlug(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("album");
      window.history.pushState({}, "", url.toString());
    }
  };

  const handleSwitchTab = (tab: "albums" | "all-photos") => {
    setActiveMainTab(tab);
    if (tab === "all-photos") {
      setSelectedAlbumSlug(null);
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("album");
      url.searchParams.set("tab", tab);
      window.history.pushState({}, "", url.toString());
    }
  };

  // Filtered albums
  const filteredAlbums = useMemo(() => {
    return albums.filter((alb) => {
      const matchCat = albumCategory === "all" || alb.category === albumCategory;
      const q = albumSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        alb.title.toLowerCase().includes(q) ||
        alb.summary.toLowerCase().includes(q) ||
        (alb.description && alb.description.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [albums, albumCategory, albumSearch]);

  // Dynamically compute category tabs from incoming dataset
  const dynamicCategories = useMemo(() => {
    const map = new Map<string, { key: string; label: string; count: number }>();

    items.forEach((item) => {
      const key = item.category || "other";
      const label = item.categoryLabel || "سایر";

      if (!map.has(key)) {
        map.set(key, { key, label, count: 1 });
      } else {
        map.get(key)!.count++;
      }
    });

    const categoriesList = Array.from(map.values()).sort((a, b) => b.count - a.count);

    return [
      { key: "all", label: "همه تصاویر", count: items.length },
      ...categoriesList,
    ];
  }, [items]);

  // Filtered individual items for "All Photos" mode
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCategory = activeCategory === "all" || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.sourceTitle && item.sourceTitle.toLowerCase().includes(q)) ||
        (item.categoryLabel && item.categoryLabel.toLowerCase().includes(q)) ||
        (item.alt && item.alt.toLowerCase().includes(q));

      return matchCategory && matchSearch;
    });
  }, [items, activeCategory, searchQuery]);

  // Grouped items for Sectioned view
  const sectionedGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groupsMap = new Map<
      string,
      {
        key: string;
        label: string;
        items: UnifiedGalleryItem[];
      }
    >();

    items.forEach((item) => {
      const key = item.category || "other";
      const label = item.categoryLabel || "سایر";

      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.sourceTitle && item.sourceTitle.toLowerCase().includes(q)) ||
        (item.alt && item.alt.toLowerCase().includes(q));

      if (matchSearch) {
        if (!groupsMap.has(key)) {
          groupsMap.set(key, { key, label, items: [item] });
        } else {
          groupsMap.get(key)!.items.push(item);
        }
      }
    });

    return Array.from(groupsMap.values()).filter((g) => g.items.length > 0);
  }, [items, searchQuery]);

  // Open Lightbox for an album photo
  const openAlbumPhotoLightbox = (photoIndex: number) => {
    if (!selectedAlbum || !selectedAlbum.photos) return;
    const images: LightboxImage[] = selectedAlbum.photos.map((p, idx) => ({
      url: getMediaUrl(p.image),
      thumbnailUrl: getMediaUrl(p.image),
      title: `${selectedAlbum.title} — عکس ${(idx + 1).toLocaleString("fa-IR")}`,
      caption: p.caption || undefined,
      alt: p.caption || selectedAlbum.title,
      categoryLabel: "گزارش اختصاصی",
    }));
    setLightboxImages(images);
    setLightboxIndex(photoIndex);
  };

  // Open Lightbox for archive items
  const openArchiveLightbox = (index: number) => {
    const images: LightboxImage[] = filteredItems.map((item) => ({
      url: item.imageUrl,
      thumbnailUrl: item.thumbnailUrl || item.imageUrl,
      title: item.title,
      caption: item.caption,
      alt: item.alt || item.title,
      sourceLink: item.sourceLink,
      sourceTitle: item.sourceTitle,
      categoryLabel: item.categoryLabel,
    }));
    setLightboxImages(images);
    setLightboxIndex(index);
  };

  const featuredAlbum = filteredAlbums[0] ?? null;
  const secondaryAlbums = filteredAlbums.slice(1);

  return (
    <div className="w-full bg-white text-[#0a1628]" dir="rtl">
      {selectedAlbum ? (
        <section className="py-8 md:py-10 bg-gray-50/70 min-h-[600px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12">
            <AlbumDetail
              album={selectedAlbum}
              onBack={handleBackToAlbums}
              onPhotoClick={openAlbumPhotoLightbox}
            />
          </div>
        </section>
      ) : (
        <>
          {/* ── Editorial Control Bar (White Surface) ── */}
          <section className="bg-white border-b border-gray-200/90 py-5 md:py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 space-y-4">
              {/* Row 1: Mode Switcher + Search */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Segmented Tab Switcher */}
                <div className="inline-flex items-center p-1 rounded-xl bg-gray-100 border border-gray-200/80 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleSwitchTab("albums")}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeMainTab === "albums"
                        ? "bg-[#060f1c] text-white shadow-sm"
                        : "text-gray-600 hover:text-[#0a1628]"
                    }`}
                  >
                    <BookOpen size={16} className={activeMainTab === "albums" ? "text-[#c49a2c]" : ""} />
                    <span>رویدادها و گزارش‌ها</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                        activeMainTab === "albums"
                          ? "bg-[#c49a2c] text-[#060f1c]"
                          : "bg-white text-gray-600 border border-gray-200"
                      }`}
                    >
                      {albums.length.toLocaleString("fa-IR")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchTab("all-photos")}
                    className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeMainTab === "all-photos"
                        ? "bg-[#060f1c] text-white shadow-sm"
                        : "text-gray-600 hover:text-[#0a1628]"
                    }`}
                  >
                    <ImageIcon size={16} className={activeMainTab === "all-photos" ? "text-[#c49a2c]" : ""} />
                    <span>آرشیو جامع تصاویر</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                        activeMainTab === "all-photos"
                          ? "bg-[#c49a2c] text-[#060f1c]"
                          : "bg-white text-gray-600 border border-gray-200"
                      }`}
                    >
                      {items.length.toLocaleString("fa-IR")}
                    </span>
                  </button>
                </div>

                {/* Search + View Mode Controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  {activeMainTab === "albums" ? (
                    <div className="relative w-full sm:w-72">
                      <Search
                        size={16}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                      />
                      <input
                        type="text"
                        value={albumSearch}
                        onChange={(e) => setAlbumSearch(e.target.value)}
                        placeholder="جستجو در گزارش‌ها و رویدادها..."
                        className="w-full pl-9 pr-10 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-200 focus:border-[#c49a2c] rounded-xl text-xs sm:text-sm text-[#0a1628] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c49a2c]/15 transition-all"
                      />
                      {albumSearch && (
                        <button
                          type="button"
                          onClick={() => setAlbumSearch("")}
                          aria-label="پاک کردن جستجو"
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a1628] p-1 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="relative w-full sm:w-72">
                        <Search
                          size={16}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="جستجو در تصاویر، محصولات و پروژه‌ها..."
                          className="w-full pl-9 pr-10 py-2.5 bg-gray-50 hover:bg-white focus:bg-white border border-gray-200 focus:border-[#c49a2c] rounded-xl text-xs sm:text-sm text-[#0a1628] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c49a2c]/15 transition-all"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            aria-label="پاک کردن جستجو"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a1628] p-1 cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200/80 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setViewMode("grid")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            viewMode === "grid"
                              ? "bg-white text-[#0a1628] shadow-sm"
                              : "text-gray-500 hover:text-[#0a1628]"
                          }`}
                          title="نمایش یکپارچه"
                        >
                          <Grid size={14} className={viewMode === "grid" ? "text-[#c49a2c]" : ""} />
                          <span>شبکه‌ای</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode("sections")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            viewMode === "sections"
                              ? "bg-white text-[#0a1628] shadow-sm"
                              : "text-gray-500 hover:text-[#0a1628]"
                          }`}
                          title="نمایش بخش‌بندی شده"
                        >
                          <Layers size={14} className={viewMode === "sections" ? "text-[#c49a2c]" : ""} />
                          <span>بخش‌بندی</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Row 2: Category Pills */}
              {activeMainTab === "albums" ? (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {ALBUM_CATEGORY_FILTERS.map((cat) => {
                    const isActive = albumCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setAlbumCategory(cat.key)}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                          isActive
                            ? "bg-[#060f1c] text-white border-[#060f1c] shadow-sm"
                            : "bg-white hover:bg-gray-50 text-gray-600 border-gray-200 hover:border-[#c49a2c]/50"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                viewMode === "grid" && (
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                      {dynamicCategories.map((tab) => {
                        const IconComponent = CATEGORY_ICON_MAP[tab.key] || Tag;
                        const isActive = activeCategory === tab.key;

                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveCategory(tab.key)}
                            className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                              isActive
                                ? "bg-[#060f1c] text-white border-[#060f1c] shadow-sm"
                                : "bg-white hover:bg-gray-50 text-gray-600 border-gray-200 hover:border-[#c49a2c]/50"
                            }`}
                          >
                            <IconComponent
                              size={13}
                              className={isActive ? "text-[#c49a2c]" : "text-gray-400"}
                            />
                            <span>{tab.label}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
                                isActive
                                  ? "bg-[#c49a2c] text-[#060f1c]"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {tab.count.toLocaleString("fa-IR")}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="text-xs text-gray-500 font-medium">
                      نمایش{" "}
                      <strong className="text-[#0a1628] font-extrabold">
                        {filteredItems.length.toLocaleString("fa-IR")}
                      </strong>{" "}
                      تصویر
                    </span>
                  </div>
                )
              )}
            </div>
          </section>

          {/* ── Main Content Surface (Soft Light Gray) ── */}
          <section className="py-8 md:py-10 bg-gray-50/70 min-h-[520px]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12">
              {/* TAB 1: ALBUMS MODE */}
              {activeMainTab === "albums" && (
                <div className="space-y-10">
                  {filteredAlbums.length > 0 ? (
                    <>
                      {/* Featured Lead Album (Full-Width Horizontal Editorial Card) */}
                      {featuredAlbum && (
                        <div>
                          <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#c49a2c]">
                              <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
                              <span>گزارش و رویداد برگزیده</span>
                            </div>
                          </div>
                          <AlbumCard
                            album={featuredAlbum}
                            onSelect={handleSelectAlbum}
                            featured
                          />
                        </div>
                      )}

                      {/* Additional Albums Grid */}
                      {secondaryAlbums.length > 0 && (
                        <div>
                          <div className="mb-5 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
                            <h2 className="text-lg font-black text-[#0a1628]">
                              سایر آلبوم‌ها و رویدادها
                            </h2>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {secondaryAlbums.map((album) => (
                              <AlbumCard
                                key={album.id}
                                album={album}
                                onSelect={handleSelectAlbum}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Subtle bridge CTA to All Photos Archive */}
                      {items.length > 0 && (
                        <div className="pt-6 border-t border-gray-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div>
                            <h3 className="text-sm sm:text-base font-extrabold text-[#0a1628]">
                              به دنبال تصاویر محصولات، خطوط تولید و پروژه‌ها هستید؟
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                              تمامی {items.length.toLocaleString("fa-IR")} تصویر ثبت‌شده در آرشیو جامع قابل جستجو و بزرگ‌نمایی هستند.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSwitchTab("all-photos")}
                            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#060f1c] text-[#0a1628] hover:text-white border border-gray-200 hover:border-[#060f1c] text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
                          >
                            <ImageIcon size={15} className="text-[#c49a2c]" />
                            <span>مشاهده آرشیو جامع تصاویر</span>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-16 text-center rounded-2xl bg-white border border-gray-200/80 shadow-sm">
                      <BookOpen size={36} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-sm font-bold text-[#0a1628]">
                        هیچ آلبومی با مشخصات جستجو شده یافت نشد.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAlbumCategory("all");
                          setAlbumSearch("");
                        }}
                        className="mt-3 px-4 py-2 rounded-lg bg-[#060f1c] hover:bg-[#c49a2c] text-white hover:text-[#060f1c] text-xs font-bold transition-colors cursor-pointer"
                      >
                        نمایش همه آلبوم‌ها
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ALL PHOTOS ARCHIVE MODE */}
              {activeMainTab === "all-photos" && (
                <div>
                  {filteredItems.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl bg-white border border-gray-200/80 shadow-sm">
                      <ImageIcon size={36} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-sm font-bold text-[#0a1628]">
                        تصویری مطابق با فیلتر انتخابی یافت نشد.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory("all");
                          setSearchQuery("");
                        }}
                        className="mt-3 px-4 py-2 rounded-lg bg-[#060f1c] hover:bg-[#c49a2c] text-white hover:text-[#060f1c] text-xs font-bold transition-colors cursor-pointer"
                      >
                        بازنشانی فیلترها
                      </button>
                    </div>
                  ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                      {filteredItems.map((item, index) => (
                        <div
                          key={item.id}
                          onClick={() => openArchiveLightbox(index)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              openArchiveLightbox(index);
                            }
                          }}
                          className="group relative flex flex-col rounded-2xl overflow-hidden bg-white border border-gray-200/90 hover:border-[#c49a2c]/60 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c49a2c]"
                        >
                          <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100">
                            <Image
                              src={item.thumbnailUrl || item.imageUrl}
                              alt={item.alt || item.title}
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#060f1c]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            {/* Hover Zoom Icon */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="w-10 h-10 rounded-full bg-[#c49a2c] text-[#060f1c] flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                                <ZoomIn size={18} />
                              </div>
                            </div>

                            {/* Category Badge */}
                            <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#0a1628] shadow-sm">
                              {item.categoryLabel}
                            </span>
                          </div>

                          {/* Caption Bar */}
                          <div className="p-4 flex-1 flex flex-col justify-between gap-2 bg-white">
                            <p className="text-xs sm:text-sm font-bold text-[#0a1628] group-hover:text-[#c49a2c] transition-colors leading-relaxed line-clamp-2">
                              {item.title}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                              <span className="text-[11px] text-gray-500 truncate">
                                {item.sourceTitle || item.categoryLabel}
                              </span>
                              {item.sourceLink && (
                                <Link
                                  href={item.sourceLink}
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`مشاهده ${item.sourceTitle || item.title}`}
                                  className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#c49a2c] hover:text-[#0a1628] transition-colors"
                                >
                                  <span>مشاهده</span>
                                  <ArrowUpLeft size={12} />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    /* Sectioned View */
                    <div className="space-y-12">
                      {sectionedGroups.map((group) => (
                        <div key={group.key} className="space-y-5">
                          <div className="flex items-center gap-3 pb-3 border-b border-gray-200">
                            <span className="w-2 h-2 rounded-full bg-[#c49a2c]" />
                            <h2 className="text-lg font-black text-[#0a1628]">
                              {group.label}
                            </h2>
                            <span className="text-xs bg-[#060f1c] text-[#e0b74c] px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                              {group.items.length.toLocaleString("fa-IR")} تصویر
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                            {group.items.map((item) => {
                              const globalIndex = filteredItems.findIndex(
                                (it) => it.id === item.id
                              );
                              return (
                                <div
                                  key={item.id}
                                  onClick={() =>
                                    openArchiveLightbox(globalIndex >= 0 ? globalIndex : 0)
                                  }
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      openArchiveLightbox(globalIndex >= 0 ? globalIndex : 0);
                                    }
                                  }}
                                  className="group relative flex flex-col rounded-2xl overflow-hidden bg-white border border-gray-200/90 hover:border-[#c49a2c]/60 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c49a2c]"
                                >
                                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100">
                                    <Image
                                      src={item.thumbnailUrl || item.imageUrl}
                                      alt={item.alt || item.title}
                                      fill
                                      unoptimized
                                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                    />
                                  </div>
                                  <div className="p-4 bg-white">
                                    <p className="text-xs sm:text-sm font-bold text-[#0a1628] group-hover:text-[#c49a2c] transition-colors leading-relaxed line-clamp-2">
                                      {item.title}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Shared Lightbox Component (Dark modal for optimal photo viewing) */}
      <ImageLightbox
        images={lightboxImages}
        initialIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}
