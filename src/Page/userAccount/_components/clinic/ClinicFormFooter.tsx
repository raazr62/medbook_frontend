import { Save, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { errorMessage } from "../../../../lib/errorMessage";
import type { useClinicForm } from "./useClinicForm";
import { Alert, Button } from "../../../../components/common/ui";

type Props = Pick<ReturnType<typeof useClinicForm>, "save" | "saved" | "discard"> & { isChanged: boolean };

/** Result of the last save, and the save bar while there is something to save. */
export default function ClinicFormFooter({ save, saved, discard, isChanged }: Props) {
  const { t } = useTranslation();
  return (
    <>
      {save.isError && <Alert tone="error">{errorMessage(save.error, t("clinic.saveFailed"))}</Alert>}
      {saved && !isChanged && <Alert tone="success">{t("clinic.saved")}</Alert>}
      {isChanged && (
        <div className="sticky bottom-3 z-10 flex flex-wrap justify-end gap-2 rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-lg backdrop-blur">
          <Button tone="soft" onClick={discard}>
            <X size={15} /> {t("clinic.discard")}
          </Button>
          <Button type="submit" disabled={save.isPending}>
            <Save size={15} /> {save.isPending ? t("clinic.saving") : t("clinic.save")}
          </Button>
        </div>
      )}
    </>
  );
}
