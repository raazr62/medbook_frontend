import type { TFunction } from "i18next";
import type { BookingDetails } from "./useBookingText";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!
  );

/** Open a printable summary of a booking in a new window. Not a receipt: the clinic takes the payment. */
export const printBooking = (details: BookingDetails, t: TFunction, lang: string, dir: string) => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const row = (label: string, value: string) =>
    `<div class="item"><span class="label">${escapeHtml(label)}</span><span class="val">${escapeHtml(value)}</span></div>`;
  const ref = escapeHtml(t("account.bookings.bookingId", { id: details.number }));

  printWindow.document.write(`<!doctype html>
    <html lang="${escapeHtml(lang)}" dir="${escapeHtml(dir)}">
      <head>
        <meta charset="utf-8">
        <title>${ref}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; max-width: 600px; margin: 0 auto; }
          .header { border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 24px; font-weight: bold; color: #0284c7; }
          .badge { background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
          .item { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
          .label { color: #64748b; font-size: 14px; }
          .val { font-weight: 600; font-size: 14px; }
          .total { margin-top: 20px; padding-top: 16px; border-top: 2px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; }
          .footer { margin-top: 40px; font-size: 12px; color: #94a3b8; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">${escapeHtml(t("account.bookings.print.title"))}</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">${ref}</div>
          </div>
          <div class="badge">${escapeHtml(details.badge)}</div>
        </div>
        ${row(t("account.bookings.print.clinic"), details.clinicName)}
        ${row(t("account.bookings.treatmentType"), details.treatmentType)}
        ${row(t("account.bookings.treatmentDates"), details.treatmentDates)}
        ${row(t("account.bookings.selectedShift"), details.selectedShift)}
        ${row(t("account.bookings.location"), details.location)}
        <div class="total"><span>${escapeHtml(t("account.bookings.print.total"))}</span><span>${escapeHtml(details.amount)}</span></div>
        <div class="footer">${escapeHtml(t("account.bookings.print.note"))}</div>
      </body>
    </html>`);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 250);
};
