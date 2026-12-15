"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ShoppingBag, Phone, X, Package } from "lucide-react";
import InquiryForm from "@/components/forms/InquiryForm";

export interface ProductInquiryContext {
  title: string;
  productCode?: string | null;
  formattedPrice?: string | null;
  url?: string;
}

interface ProductInquiryButtonProps {
  product: ProductInquiryContext;
  label: string;
  priceAvailable: boolean;
  className?: string;
  iconSize?: number;
}

export default function ProductInquiryButton({
  product,
  label,
  priceAvailable,
  className = "",
  iconSize = 16,
}: ProductInquiryButtonProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const subject = priceAvailable ? "سفارش و صدور پیش‌فاکتور" : "استعلام قیمت";

  const productLine = `محصول: ${product.title}${product.productCode ? ` (کد: ${product.productCode})` : ""}`;
  const priceLine = product.formattedPrice ? `قیمت درج‌شده در سایت: ${product.formattedPrice}` : "";
  const contextPrefix = [productLine, priceLine, product.url ? `لینک: ${product.url}` : ""]
    .filter(Boolean)
    .join("\n");

  const initialMessage = priceAvailable
    ? `با سلام، درخواست خرید و صدور پیش‌فاکتور رسمی برای «${product.title}» با قیمت ${product.formattedPrice} را دارم.\nتعداد مورد نیاز: ۱ دستگاه\nمحل تحویل: `
    : `با سلام، لطفاً قیمت، شرایط پرداخت و زمان تحویل «${product.title}» را اعلام فرمایید.\nتعداد مورد نیاز: ۱ دستگاه\nمحل تحویل: `;

  const modal = open ? (
    <div
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-inquiry-title"
      dir="rtl"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-[#060f1c]/70 backdrop-blur-sm cursor-default"
      />

      <div className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#060f1c] text-white px-5 sm:px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-[#c49a2c] block mb-1">
              {priceAvailable ? "ثبت سفارش و درخواست پیش‌فاکتور" : "استعلام قیمت و مشاوره فنی"}
            </span>
            <h2 id="product-inquiry-title" className="text-base sm:text-lg font-extrabold leading-snug">
              {product.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن فرم"
            className="shrink-0 w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Product summary strip */}
        <div className="px-5 sm:px-6 py-3.5 bg-amber-50/60 border-b border-[#c49a2c]/20 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 text-[#0a1628] font-semibold">
            <Package size={15} className="text-[#c49a2c]" />
            {product.productCode ? `کد محصول: ${product.productCode}` : "محصول انتخاب‌شده"}
          </span>
          {product.formattedPrice ? (
            <span className="inline-flex items-center gap-1.5 text-[#0a1628]">
              قیمت: <strong className="font-black">{product.formattedPrice}</strong>
            </span>
          ) : (
            <span className="text-gray-600">قیمت پس از بررسی توسط کارشناس اعلام می‌شود</span>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <InquiryForm
            compact
            initialSubject={subject}
            initialMessage={initialMessage}
            contextPrefix={contextPrefix}
            submitLabel={priceAvailable ? "ثبت درخواست سفارش" : "ارسال استعلام"}
          />
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {priceAvailable ? <ShoppingBag size={iconSize} /> : <Phone size={iconSize} />}
        <span>{label}</span>
      </button>
      {modal ? createPortal(modal, document.body) : null}
    </>
  );
}
