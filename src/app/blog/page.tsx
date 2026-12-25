import type { Metadata } from "next";
import { getSettings, getPage, getPosts } from "@/lib/payload";
import { SITE_URL } from "@/lib/env";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PageHero from "@/components/ui/PageHero";
import BreadcrumbSchema from "@/components/ui/BreadcrumbSchema";
import { getMediaUrl } from "@/lib/media";
import BlogHubView from "./BlogHubView";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("blog");
  const title = page?.metaTitle || "اخبار و بازتاب رسانه‌ای هزاره کالا";
  const description =
    page?.metaDescription ||
    "تازه‌ترین اخبار صنعتی، بازتاب رسانه‌ای شرکت هزاره کالا دانش اروند در خبرگزاری‌های معتبر، گزارش‌های تصویری و مقالات تخصصی پمپ و تجهیزات نفت و گاز.";
  const rawImage = page?.heroImage ? getMediaUrl(page.heroImage) : "";
  const isWhatsAppFriendly = /\.(jpe?g|png)(\?.*)?$/i.test(rawImage);
  const ogImageUrl =
    rawImage && isWhatsAppFriendly
      ? rawImage.startsWith("http")
        ? rawImage
        : `${SITE_URL}${rawImage}`
      : `${SITE_URL}/images/og-logo.jpg`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/blog`,
    },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: `${SITE_URL}/blog`,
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
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPage() {
  const [settings, page, posts] = await Promise.all([
    getSettings(),
    getPage("blog"),
    getPosts(50),
  ]);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "اخبار و بازتاب رسانه‌ای هزاره کالا",
    description:
      page?.excerpt ||
      "تازه‌ترین اخبار صنعتی، بازتاب رسانه‌ای و مقالات تخصصی مهندسی پمپ و تجهیزات نفت و گاز",
    url: `${SITE_URL}/blog`,
    mainEntity: posts.map((post) => ({
      "@type": "NewsArticle",
      headline: post.title,
      description: post.excerpt || "",
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.publishedAt || post.createdAt,
      author: {
        "@type": "Organization",
        name: post.author || "هزاره کالا دانش اروند",
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <BreadcrumbSchema
        items={[
          { name: "خانه", url: SITE_URL },
          { name: "اخبار و رسانه‌ها", url: `${SITE_URL}/blog` },
        ]}
      />

      <main className="min-h-screen bg-white" dir="rtl">
        <Header settings={settings} />

        <PageHero
          title="اخبار و بازتاب رسانه‌ای هزاره کالا"
          subtitle="پوشش رسانه‌ای، رویدادها و مقالات تخصصی"
          excerpt="تازه‌ترین بازتاب‌های خبری در رسانه‌های معتبر، گزارش‌های تصویری کارخانه و مقالات فنی مهندسی پمپ و تجهیزات صنایع نفت و گاز"
          image={page?.heroImage}
          breadcrumb={[
            { label: "خانه", href: "/" },
            { label: "اخبار و رسانه‌ها" },
          ]}
        />

        <BlogHubView posts={posts} />

        <Footer settings={settings} />
      </main>
    </>
  );
}
