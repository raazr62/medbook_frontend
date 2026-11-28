import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="mt-38 flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-xl font-bold text-gray-900">{t("notFound.title")}</h1>
      <p className="mb-4 max-w-md text-sm text-gray-500">{t("notFound.text")}</p>
      <Link to="/" className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600">
        {t("notFound.home")}
      </Link>
    </div>
  );
}
