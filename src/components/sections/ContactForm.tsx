"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import InquiryForm from "@/components/forms/InquiryForm";

export default function ContactForm() {
  const searchParams = useSearchParams();
  const sectionRef = useRef<HTMLElement>(null);

  const titleParam = searchParams.get("title") || searchParams.get("product") || "";
  const priceParam = searchParams.get("price") || "";
  const codeParam = searchParams.get("code") || "";
  const serviceParam = searchParams.get("service") || "";
  const machineParam = searchParams.get("machine") || "";

  const hasPrefill = Boolean(titleParam || serviceParam || machineParam);

  useEffect(() => {
    if (hasPrefill && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hasPrefill]);

  let initialSubject = "";
  let initialMessage = "";

  if (titleParam) {
    const codePart = codeParam ? ` (کد: ${codeParam})` : "";
    if (priceParam) {
      initialSubject = "سفارش و صدور پیش‌فاکتور";
      initialMessage = `با سلام، درخواست خرید و صدور پیش‌فاکتور رسمی برای محصول «${titleParam}»${codePart} با قیمت درج‌شده ${priceParam} را دارم.\nتعداد مورد نیاز: ۱ دستگاه\nمحل تحویل: `;
    } else {
      initialSubject = "استعلام قیمت";
      initialMessage = `با سلام، درخواست استعلام قیمت، شرایط تحویل و مشخصات فنی برای محصول «${titleParam}»${codePart} را دارم.\nتعداد مورد نیاز: ۱ دستگاه\nمحل تحویل: `;
    }
  } else if (machineParam || serviceParam) {
    initialSubject = "مشاوره فنی";
    initialMessage = `با سلام، درخواست مشاوره فنی و استعلام خدمات در بخش ${machineParam || serviceParam} را دارم.\n`;
  }

  const formKey = `${titleParam}|${priceParam}|${codeParam}|${serviceParam}|${machineParam}`;

  return (
    <section
      id="contact-form"
      ref={sectionRef}
      className="w-full max-w-full overflow-x-hidden py-12 md:py-16 bg-gray-50 scroll-mt-24"
      dir="rtl"
      aria-labelledby="contact-form-heading"
    >
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="text-center mb-10 md:mb-12">
          <span className="text-[#c49a2c] text-xs md:text-sm font-bold uppercase tracking-widest">
            با ما در ارتباط باشید
          </span>

          <h2
            id="contact-form-heading"
            className="text-2xl md:text-4xl font-extrabold text-[#0a1628] mt-3"
          >
            ارسال پیام
          </h2>

          <p className="text-gray-600 mt-4 text-sm md:text-base leading-relaxed">
            برای استعلام قیمت، مشاوره فنی و یا هرگونه سوال با ما تماس بگیرید
          </p>
        </div>

        <InquiryForm
          key={formKey}
          initialSubject={initialSubject}
          initialMessage={initialMessage}
          submitLabel="ارسال پیام"
        />
      </div>
    </section>
  );
}
