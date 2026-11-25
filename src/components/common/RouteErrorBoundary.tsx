import { useTranslation } from "react-i18next";
import { Link, useRouteError } from "react-router-dom";

export default function RouteErrorBoundary() {
  const { t } = useTranslation();
  const error = useRouteError();
  console.error("Route Error Boundary caught error:", error);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6 gap-4 mt-28">
      <h1 className="text-3xl font-bold text-red-600">{t("errors.title")}</h1>
      <p className="text-sm max-w-md bg-red-50 text-red-700 p-3 rounded-xl border border-red-100">
        {error instanceof Error && error.message ? error.message : t("errors.unexpected")}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 bg-primary text-white rounded-xl font-semibold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
        >
          {t("errors.reload")}
        </button>
        <Link to="/" className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all">
          {t("notFound.home")}
        </Link>
      </div>
    </div>
  );
}
