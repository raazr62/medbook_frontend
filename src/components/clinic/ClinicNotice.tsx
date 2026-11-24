import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

type Props = {
  title: string;
  text?: string;
  /** Offered when trying again may help. */
  onRetry?: () => void;
};

/** Shown instead of a page that needs a clinic. */
export default function ClinicNotice({ title, text, onRetry }: Props) {
  const { t } = useTranslation();
  return (
    <div className="mt-38 flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-xl font-bold text-gray-900">{title}</h1>
      {text && <p className="mb-4 max-w-md text-sm text-gray-500">{text}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            {t("common.tryAgain")}
          </button>
        )}
        <Link
          to="/see-all-clinic"
          className="rounded-xl bg-linear-to-br from-sky-400 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {t("clinic.public.browse")}
        </Link>
      </div>
    </div>
  );
}
