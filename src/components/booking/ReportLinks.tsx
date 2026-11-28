import { FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Booking } from "../../lib/bookingApi";

/** The medical reports of a booking. The links work for a few minutes. */
export default function ReportLinks({ reports }: { reports: Booking["medical_reports"] }) {
  const { t } = useTranslation();
  if (!reports.length) return <p className="text-sm text-gray-500">{t("clinic.bookings.noReports")}</p>;
  return (
    <ul className="space-y-2">
      {reports.map((report, index) => (
        <li key={report.id}>
          <a
            href={report.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-2xl border border-gray-200 p-3 text-sm font-semibold text-sky-700 hover:bg-sky-50"
          >
            <FileText size={17} /> {t("clinic.bookings.report", { number: index + 1 })}
          </a>
        </li>
      ))}
    </ul>
  );
}
