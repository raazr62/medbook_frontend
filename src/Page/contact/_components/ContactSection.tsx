import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Trans, useTranslation } from "react-i18next";
import LegalLinks from "../../../components/legal/LegalLinks";
import SocialLinks from "../../../components/site/SocialLinks";
import { phoneHref, useSite } from "../../../lib/siteApi";
import ContactMap from "./ContactMap";
import {
  ContactApiError,
  submitContactMessage,
  type ContactSubmitPayload,
} from "../../../lib/contactApi";

// ─── Query Types ──────────────────────────────────────────────────────────────
const QUERY_TYPES = [
  "general_inquiry", "book_an_appointment", "list_my_clinic", "technical_support", "billing_payments", "partnership", "other",
] as const;

// ─── Select Dropdown ──────────────────────────────────────────────────────────
function SelectDropdown({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm transition-all duration-200 focus:outline-none focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/10"
      >
        <span className={value ? "text-gray-700" : "text-gray-300"}>
          {options.find((option) => option.value === value)?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute inset-x-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden py-2"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full text-start px-4 py-3 text-sm hover:bg-sky-50 transition-colors flex items-center justify-between ${
                  value === opt.value ? "text-sky-600 bg-sky-50" : "text-gray-700"
                }`}
              >
                {opt.label}
                {value === opt.value && <Check size={14} className="text-sky-500" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Checkbox ─────────────────────────────────────────────────────────────────
function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <div
        onClick={() => onChange(!checked)}
        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all duration-200 ${
          checked ? "bg-[#38bdf8] border-[#38bdf8]" : "border-gray-300 bg-white group-hover:border-[#38bdf8]"
        }`}
      >
        <AnimatePresence>
          {checked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Check size={11} className="text-white" strokeWidth={3} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <span className="text-sm text-gray-500 leading-relaxed">{label}</span>
    </label>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ContactSection() {
  const { t } = useTranslation();
  const { data: site } = useSite();
  const contact = site?.contact;
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    queryType: "",
    message: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const contactMutation = useMutation({
    mutationFn: (payload: ContactSubmitPayload) => submitContactMessage(payload),
    onSuccess: () => {
      setToast({
        type: "success",
        message: t("contact.sent"),
      });
      setForm({
        fullName: "",
        email: "",
        queryType: "",
        message: "",
      });
      setAgreed(false);
    },
    onError: (error) => {
      setToast({
        type: "error",
        message:
          error instanceof ContactApiError
            ? error.message
            : t("contact.failed"),
      });
    },
  });

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.fullName.trim() || !form.email.trim() || !form.queryType || !form.message.trim()) {
      setToast({ type: "error", message: t("contact.incomplete") });
      return;
    }

    if (!agreed) {
      setToast({ type: "error", message: t("contact.agreeFirst") });
      return;
    }

    const payload: ContactSubmitPayload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      queryType: form.queryType,
      message: form.message.trim(),
      isAgree: agreed,
    };

    contactMutation.mutate(payload);
  };

  return (
    <section
      className="w-full bg-white py-16 px-4 sm:px-6"
      style={{ fontFamily: "'Nunito Sans', 'Segoe UI', sans-serif" }}
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`fixed end-5 top-28 z-[70] max-w-sm rounded-2xl border px-5 py-4 text-sm font-medium shadow-2xl ${
              toast.type === "success"
                ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                : "border-red-100 bg-red-50 text-red-700"
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto">

        {/* ── HEADER ── */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2
            className="text-4xl font-bold mb-3"
            style={{ color: "#38bdf8", fontFamily: "'Raleway', 'Nunito Sans', sans-serif" }}
          >
            {t("contact.title")}
          </h2>
          <p className="text-gray-400 text-sm">
            {t("contact.subtitle")}
          </p>
        </motion.div>

        {/* ── INFO ROW ── */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12 pb-8 border-b border-gray-100"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Address */}
          {contact?.address && (
            <div>
              <h3 className="text-base font-bold text-gray-800 mb-3">{t("contact.address")}</h3>
              <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line">{contact.address}</p>
            </div>
          )}

          {/* Contact */}
          {contact && (
            <div>
              <h3 className="text-base font-bold text-gray-800 mb-3">{t("nav.contact")}</h3>
              <p className="text-sm text-gray-500 mb-1 break-words">
                {t("contact.email")}{" "}
                <a href={`mailto:${contact.email}`} className="hover:text-[#38bdf8] transition-colors">{contact.email}</a>
              </p>
              <p className="text-sm text-gray-500">
                {t("contact.phone")}{" "}
                <a href={phoneHref(contact.phone)} dir="ltr" className="hover:text-[#38bdf8] transition-colors">{contact.phone}</a>
              </p>
            </div>
          )}

          {/* Connect with us */}
          <div>
            <h3 className="text-base font-bold text-gray-800 mb-3">{t("contact.connect")}</h3>
            <p className="text-sm text-gray-500 mb-4">
              {t("contact.partner")}
            </p>
            <SocialLinks look="color" />
          </div>
        </motion.div>

        {/* ── MAP + FORM ── */}
        <div className="flex flex-col lg:flex-row gap-6">

          {/* LEFT — Map */}
          <motion.div
            className="flex-1 rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
            style={{ minHeight: 460 }}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <ContactMap />
          </motion.div>

          {/* RIGHT — Form */}
          <motion.div
            className="flex-1"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm px-7 py-8 flex flex-col gap-5 h-full"
            >
              <h3
                className="text-xl font-semibold text-gray-800 text-center mb-1"
                style={{ fontFamily: "'Raleway', 'Nunito Sans', sans-serif" }}
              >
                {t("contact.formTitle")}
              </h3>

              {/* Full Name + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-600">{t("common.fullName")}</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={set("fullName")}
                    required
                    placeholder={t("contact.namePlaceholder")}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-300 outline-none focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/10 transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-600">{t("common.emailAddress")}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    required
                    placeholder="email@example.com"
                    className="px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-300 outline-none focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/10 transition-all"
                  />
                </div>
              </div>

              {/* Query Type */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("contact.queryType")}</label>
                <SelectDropdown
                  value={form.queryType}
                  onChange={(v) => setForm((p) => ({ ...p, queryType: v }))}
                  options={QUERY_TYPES.map((value) => ({ value, label: t(`contact.queryTypes.${value}`) }))}
                  placeholder={t("contact.queryPlaceholder")}
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-xs font-semibold text-gray-600">{t("contact.message")}</label>
                <textarea
                  value={form.message}
                  onChange={set("message")}
                  required
                  placeholder={t("contact.messagePlaceholder")}
                  rows={5}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-300 outline-none focus:border-[#38bdf8] focus:ring-2 focus:ring-[#38bdf8]/10 transition-all resize-none"
                />
              </div>

              {/* Privacy checkbox */}
              <Checkbox
                checked={agreed}
                onChange={setAgreed}
                label={
                  <Trans i18nKey="contact.agree" components={{ legal: <LegalLinks audience="patient" /> }} />
                }
              />

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={contactMutation.isPending}
                whileHover={{ opacity: 0.92 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-xl text-white font-semibold text-sm transition-all disabled:cursor-not-allowed disabled:opacity-70"
                style={{ background: "linear-gradient(90deg, #38bdf8 0%, #22d3ee 100%)" }}
              >
                {contactMutation.isPending ? t("contact.sending") : t("contact.submit")}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
