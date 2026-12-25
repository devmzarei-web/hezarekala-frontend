import type { Metadata } from "next";
import { getSettings, getPostBySlug } from "@/lib/payload";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import RichTextRenderer from "@/components/ui/RichTextRenderer";
import BreadcrumbSchema from "@/components/ui/BreadcrumbSchema";
import PostMediaGallery from "@/components/sections/PostMediaGallery";
import CopyLinkButton from "./CopyLinkButton";
import { getMediaUrl } from "@/lib/media";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpLeft,
  Calendar,
  User,
  Tag,
  Newspaper,
  Globe,
} from "lucide-react";
import { SITE_URL } from "@/lib/env";

export const revalidate = 60;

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

function getHostnameLabel(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl.replace(/^https?:\/\//, "").split("/")[0] || rawUrl;
  }
}

function toPersianDigits(num: number | string): string {
  const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

function resolveOgImageUrl(media: unknown): string {
  const fallback = `${SITE_URL}/images/og-logo.jpg`;
  if (!media) return fallback;

  const isWhatsAppFriendly = (url: string) => /\.(jpe?g|png)(\?.*)?$/i.test(url);
  const toAbs = (url: string) => (url.startsWith("http") ? url : `${SITE_URL}${url}`);

  if (typeof media === "object" && media !== null) {
    const m = media as {
      url?: string | null;
      filesize?: number | null;
      sizes?: Record<string, { url?: string | null; filesize?: number | null } | undefined>;
    };

    if (m.url && isWhatsAppFriendly(m.url) && (!m.filesize || m.filesize <= 600_000)) {
      return toAbs(getMediaUrl(m.url));
    }

    for (const key of ["hero", "card", "thumbnail"]) {
      const sz = m.sizes?.[key];
      if (sz?.url && isWhatsAppFriendly(sz.url) && (!sz.filesize || sz.filesize <= 600_000)) {
        return toAbs(getMediaUrl(sz.url));
      }
    }

    return fallback;
  }

  if (typeof media === "string" && isWhatsAppFriendly(media)) {
    return toAbs(getMediaUrl(media));
  }

  return fallback;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  const canonicalUrl = `${SITE_URL}/blog/${post?.slug || slug}`;
  const title = post?.metaTitle || post?.title || "خبر و گزارش | هزاره کالا";
  const description =
    post?.metaDescription ||
    post?.excerpt ||
    "گزارش خبری و مقاله تخصصی از شرکت هزاره کالا دانش اروند";

  const ogImageUrl = resolveOgImageUrl(post?.featuredImage);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      locale: "fa_IR",
      url: canonicalUrl,
      siteName: "هزاره کالا دانش اروند",
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      publishedTime: post?.publishedAt || post?.createdAt,
      authors: post?.author ? [post.author] : ["هزاره کالا دانش اروند"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([
    getSettings(),
    getPostBySlug(slug),
  ]);

  if (!post) {
    return (
      <main className="min-h-screen bg-white" dir="rtl">
        <Header settings={settings} />
        <div className="text-center py-32 px-4">
          <h1 className="text-3xl font-black text-[#0a1628] mb-4">
            خبر یا مقاله مورد نظر یافت نشد
          </h1>
          <Link
            href="/blog"
            className="text-[#c49a2c] font-bold hover:underline"
          >
            بازگشت به اخبار و رسانه‌ها
          </Link>
        </div>
        <Footer settings={settings} />
      </main>
    );
  }

  const imageUrl = post.featuredImage ? getMediaUrl(post.featuredImage) : "";
  const imageAlt =
    post.featuredImage &&
    typeof post.featuredImage === "object" &&
    "alt" in post.featuredImage &&
    post.featuredImage.alt
      ? post.featuredImage.alt
      : post.title;

  const publishDate = post.publishedAt || post.createdAt;
  const categoryLabel = post.category
    ? CATEGORY_LABELS[post.category] || post.category
    : "خبر";
  const outlets = Array.isArray(post.mediaOutlets) ? post.mediaOutlets : [];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": post.category === "media-coverage" || post.category === "news" ? "NewsArticle" : "Article",
    headline: post.title,
    description: post.excerpt || "",
    image: imageUrl || undefined,
    datePublished: publishDate,
    dateModified: post.updatedAt || publishDate,
    author: {
      "@type": "Person",
      name: post.author || "هزاره کالا دانش اروند",
    },
    publisher: {
      "@type": "Organization",
      name: settings?.siteName || "هزاره کالا دانش اروند",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <BreadcrumbSchema
        items={[
          { name: "خانه", url: SITE_URL },
          { name: "اخبار و رسانه‌ها", url: `${SITE_URL}/blog` },
          { name: post.title, url: `${SITE_URL}/blog/${post.slug}` },
        ]}
      />

      <main className="min-h-screen bg-white" dir="rtl">
        <Header settings={settings} />

        {/* Editorial Dark Navy Hero */}
        <section className="relative bg-[#0a1628] pt-24 pb-16 md:pt-32 md:pb-20 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-l from-[#c49a2c] via-[#e5c158] to-transparent" />
          <div className="w-full px-5 sm:px-8 md:px-12 lg:px-16 max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-gray-300 hover:text-[#e5c158] text-sm font-medium transition-colors"
              >
                <ArrowRight size={16} />
                <span>بازگشت به اخبار و رسانه‌ها</span>
              </Link>

              <CopyLinkButton />
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-300 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c49a2c] text-[#060f1c] font-bold">
                <Tag size={13} />
                {categoryLabel}
              </span>
              {publishDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#c49a2c]" />
                  {new Date(publishDate).toLocaleDateString("fa-IR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              )}
              {post.author && (
                <span className="inline-flex items-center gap-1.5">
                  <User size={14} className="text-[#c49a2c]" />
                  {post.author}
                </span>
              )}
              {outlets.length > 0 && (
                <a
                  href="#media-sources"
                  className="inline-flex items-center gap-1.5 text-[#e5c158] hover:underline font-bold"
                >
                  <Globe size={14} />
                  <span>منتشر شده در {toPersianDigits(outlets.length)} رسانه</span>
                </a>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="text-gray-300/90 text-sm sm:text-base md:text-lg leading-relaxed">
                {post.excerpt}
              </p>
            )}
          </div>
        </section>

        {/* Featured Image (full uncropped display) */}
        {imageUrl && (
          <section className="w-full px-5 sm:px-8 md:px-12 lg:px-16 max-w-6xl mx-auto -mt-10 relative z-10">
            <div className="w-full rounded-2xl shadow-2xl border border-white/10 overflow-hidden bg-[#060f1c] flex items-center justify-center">
              <img
                src={imageUrl}
                alt={imageAlt}
                className="w-full h-auto max-h-[680px] object-contain"
              />
            </div>
          </section>
        )}

        {/* Main Content + Media Sources + Event Gallery/Videos */}
        <section className="py-12 md:py-16">
          <div className="w-full px-5 sm:px-8 md:px-12 lg:px-16 max-w-6xl mx-auto">
            <div className="prose prose-lg max-w-none text-gray-800 leading-9 text-justify">
              <RichTextRenderer content={post.content} />
            </div>

            {/* Dedicated Multi-Outlet Attribution Grid */}
            {outlets.length > 0 && (
              <section
                id="media-sources"
                aria-labelledby="media-sources-heading"
                className="mt-14 pt-8 border-t border-gray-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-1 h-6 rounded-full bg-[#c49a2c]" />
                    <h2
                      id="media-sources-heading"
                      className="text-xl sm:text-2xl font-extrabold text-[#0a1628]"
                      style={{ textShadow: "none" }}
                    >
                      بازتاب در رسانه‌ها و لینک منابع انتشار
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0a1628]/5 text-[#0a1628] text-xs font-bold">
                    <Globe size={13} className="text-[#c49a2c]" />
                    {toPersianDigits(outlets.length)} خبرگزاری
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {outlets.map((outlet, idx) => {
                    const logoUrl = outlet.logo ? getMediaUrl(outlet.logo) : "";
                    const domain = getHostnameLabel(outlet.url);
                    return (
                      <a
                        key={outlet.id || `${outlet.name}-${idx}`}
                        href={outlet.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 bg-[#f8f9fb] hover:bg-white hover:border-[#c49a2c] hover:shadow-md hover:shadow-[#c49a2c]/10 transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#0a1628] text-[#e5c158] flex items-center justify-center shrink-0 border border-[#c49a2c]/30 overflow-hidden">
                            {logoUrl ? (
                              <img
                                src={logoUrl}
                                alt={outlet.name}
                                className="w-full h-full object-contain p-1 bg-white"
                                loading="lazy"
                              />
                            ) : (
                              <Newspaper size={17} />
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
                              {domain}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9a7619] group-hover:text-[#0a1628] shrink-0">
                          <span>مطالعه در منبع</span>
                          <ArrowUpLeft
                            size={15}
                            className="text-[#c49a2c] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                          />
                        </span>
                      </a>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Attached Event Photos & Videos */}
            <PostMediaGallery post={post} />
          </div>
        </section>

        <Footer settings={settings} />
      </main>
    </>
  );
}
