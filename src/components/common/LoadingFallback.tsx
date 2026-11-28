import { useTranslation } from "react-i18next";

export default function LoadingFallback() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center min-h-[40vh] text-lg font-semibold text-(--text)">
      {t("common.loading")}
    </div>
  );
}
