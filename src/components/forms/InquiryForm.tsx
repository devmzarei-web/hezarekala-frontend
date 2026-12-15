"use client";

import { useState, useRef } from "react";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import { PAYLOAD_API_URL } from "@/lib/env";

export const INQUIRY_SUBJECTS = [
  { value: "", label: "انتخاب موضوع" },
  { value: "سفارش و صدور پیش‌فاکتور", label: "سفارش و صدور پیش‌فاکتور" },
  { value: "استعلام قیمت", label: "استعلام قیمت" },
  { value: "مشاوره فنی", label: "مشاوره فنی" },
  { value: "همکاری تجاری", label: "همکاری تجاری" },
  { value: "خدمات پس از فروش", label: "خدمات پس از فروش" },
  { value: "سایر", label: "سایر" },
];

export interface InquiryFormProps {
  initialSubject?: string;
  initialMessage?: string;
  /** Compact layout for modals (single column, smaller paddings). */
  compact?: boolean;
  submitLabel?: string;
  onSuccess?: () => void;
  /** Optional read-only context line prepended to the submitted message (e.g. product details). */
  contextPrefix?: string;
}

type FormState = {
  fullName: string;
  company: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
};

export default function InquiryForm({
  initialSubject = "",
  initialMessage = "",
  compact = false,
  submitLabel = "ارسال پیام",
  onSuccess,
  contextPrefix,
}: InquiryFormProps) {
  const emptyState: FormState = {
    fullName: "",
    company: "",
    phone: "",
    email: "",
    subject: initialSubject,
    message: initialMessage,
  };

  const [formData, setFormData] = useState<FormState>(emptyState);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const honeypotRef = useRef<HTMLInputElement>(null);

  const subjectOptions = INQUIRY_SUBJECTS.some((s) => s.value === initialSubject)
    ? INQUIRY_SUBJECTS
    : [...INQUIRY_SUBJECTS, { value: initialSubject, label: initialSubject }];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (honeypotRef.current?.value) {
      setStatus("success");
      return;
    }

    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.subject || !formData.message.trim()) {
      setStatus("error");
      setErrorMessage("لطفاً فیلدهای ستاره‌دار (نام، شماره تماس، موضوع و متن پیام) را تکمیل کنید.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    const payload = {
      ...formData,
      message: contextPrefix ? `${contextPrefix}\n\n${formData.message}` : formData.message,
    };

    try {
      const res = await fetch(`${PAYLOAD_API_URL}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.errors?.[0]?.message || "خطا در ارسال پیام");
      }

      setStatus("success");
      setFormData(emptyState);
      onSuccess?.();
    } catch (err: unknown) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "خطایی رخ داد. لطفاً دوباره تلاش کنید.");
    }
  };

  const inputClass =
    "block w-full max-w-full min-w-0 px-4 py-3 border border-gray-200 rounded-lg bg-white text-[#0a1628] focus:outline-none focus:border-[#c49a2c] focus:ring-2 focus:ring-[#c49a2c]/15 transition-colors";
  const labelClass = "block text-sm font-bold text-gray-700 mb-2";

  if (status === "success") {
    return (
      <div
        className={`w-full max-w-full bg-green-50 border border-green-200 rounded-2xl text-center ${
          compact ? "p-6" : "p-5 sm:p-8"
        }`}
        role="alert"
      >
        <CheckCircle size={44} className="text-green-500 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-lg sm:text-xl font-bold text-green-800 mb-2">
          درخواست شما با موفقیت ثبت شد
        </h3>
        <p className="text-green-700 text-sm sm:text-base leading-relaxed">
          کارشناسان فروش هزاره کالا در اسرع وقت با شما تماس خواهند گرفت.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 bg-[#c49a2c] text-black px-6 py-2 rounded-lg font-bold hover:bg-[#d4a82c] transition-colors"
        >
          ارسال درخواست جدید
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full max-w-full min-w-0 ${
        compact ? "" : "bg-white rounded-2xl p-4 sm:p-6 md:p-8 border border-gray-100 shadow-sm"
      } overflow-hidden`}
      noValidate
    >
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">وب‌سایت</label>
        <input ref={honeypotRef} type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid w-full min-w-0 grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="min-w-0">
          <label htmlFor="fullName" className={labelClass}>
            نام و نام خانوادگی <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            autoComplete="name"
            className={inputClass}
            placeholder="نام کامل شما"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="phone" className={labelClass}>
            شماره تماس <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            inputMode="tel"
            autoComplete="tel"
            className={inputClass}
            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
            dir="ltr"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="company" className={labelClass}>
            نام شرکت / سازمان
          </label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            autoComplete="organization"
            className={inputClass}
            placeholder="نام شرکت شما"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="email" className={labelClass}>
            ایمیل
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            className={inputClass}
            placeholder="email@example.com"
            dir="ltr"
          />
        </div>
      </div>

      <div className="mb-4 min-w-0">
        <label htmlFor="subject" className={labelClass}>
          موضوع <span className="text-red-500">*</span>
        </label>
        <select
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          required
          className={inputClass}
        >
          {subjectOptions.map((s) => (
            <option key={s.value || "empty"} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-5 min-w-0">
        <label htmlFor="message" className={labelClass}>
          متن پیام <span className="text-red-500">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={compact ? 4 : 5}
          className={`${inputClass} resize-y leading-relaxed`}
          placeholder="تعداد مورد نیاز، محل تحویل و هر توضیح دیگری را بنویسید..."
        />
      </div>

      {status === "error" && (
        <div className="flex min-w-0 items-start gap-2 text-red-600 bg-red-50 p-3 rounded-lg mb-4" role="alert">
          <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span className="min-w-0 break-words text-sm">{errorMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className={`w-full max-w-full flex items-center justify-center gap-2 bg-[#c49a2c] hover:bg-[#d4a82c] text-black rounded-lg font-bold transition-all hover:shadow-lg disabled:opacity-50 ${
          compact ? "px-5 py-3 text-base" : "px-5 sm:px-8 py-3 sm:py-4 text-base sm:text-lg"
        }`}
      >
        {status === "loading" ? (
          <span className="animate-pulse">در حال ارسال...</span>
        ) : (
          <>
            <Send size={18} aria-hidden="true" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>
    </form>
  );
}
