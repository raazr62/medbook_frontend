import { useState } from "react";
import { FileText, Save, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import FilePicker from "../../../../components/form/FilePicker";
import FormField from "../../../../components/form/FormField";
import { inputClassName } from "../../../../components/form/inputClassName";
import {
  DOCUMENT_KINDS,
  DOCUMENT_RULES,
  addDocument,
  deleteDocument,
  updateClinic,
  useClinicAction,
  type DocumentKind,
  type MyClinic,
} from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useLiveEditGuard } from "./liveEdit";
import { Alert, Button, Card, EmptyState } from "../../../../components/common/ui";

/** Licence details and private documents: only the owner and reviewers see them. */
export default function ClinicDocuments({ clinic }: { clinic: MyClinic }) {
  const { t, i18n } = useTranslation();
  const guard = useLiveEditGuard();
  const add = useClinicAction(addDocument);
  const remove = useClinicAction(deleteDocument);
  const save = useClinicAction(updateClinic);
  const [kind, setKind] = useState<DocumentKind>("licence");
  const [licence, setLicence] = useState({
    facility_license_number: clinic.facility_license_number ?? "",
    accreditation_authority: clinic.accreditation_authority ?? "",
  });
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "medium" });
  const failed = [add, remove, save].find((action) => action.isError);
  const changed =
    licence.facility_license_number !== (clinic.facility_license_number ?? "") ||
    licence.accreditation_authority !== (clinic.accreditation_authority ?? "");

  return (
    <div className="space-y-6">
      {failed && <Alert tone="error">{errorMessage(failed.error, t("clinic.saveFailed"))}</Alert>}
      <Card title={t("clinic.documents.licenceTitle")}>
        <form
          className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            if (licence.facility_license_number.trim()) guard(() => save.mutate(licence));
          }}
        >
          <FormField label={t("clinic.form.licenceNumber")}>
            {(id) => <input id={id} required maxLength={100} value={licence.facility_license_number} onChange={(e) => setLicence({ ...licence, facility_license_number: e.target.value })} className={inputClassName()} />}
          </FormField>
          <FormField label={t("clinic.form.accreditation")}>
            {(id) => <input id={id} maxLength={255} value={licence.accreditation_authority} onChange={(e) => setLicence({ ...licence, accreditation_authority: e.target.value })} className={inputClassName()} />}
          </FormField>
          <Button type="submit" disabled={!changed || save.isPending}><Save size={15} /> {t("clinic.save")}</Button>
        </form>
      </Card>

      <Card title={t("clinic.documents.title")} text={t("clinic.documents.text")}>
        <div className="space-y-5">
          {clinic.documents.length === 0 ? (
            <EmptyState icon={<FileText size={22} />} title={t("clinic.documents.empty")} />
          ) : (
            <ul className="space-y-2">
              {clinic.documents.map((document) => (
                <li key={document.id} className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText size={20} className="shrink-0 text-sky-500" />
                    <div className="min-w-0">
                      <a href={document.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-sky-700 hover:underline">
                        {document.name || t(`clinic.documents.kinds.${document.kind}`)}
                      </a>
                      <p className="text-xs text-gray-500">
                        {t(`clinic.documents.kinds.${document.kind}`)} · {date.format(new Date(document.created_at))}
                      </p>
                    </div>
                  </div>
                  <Button tone="danger" className="!p-2.5" disabled={remove.isPending} onClick={() => guard(() => remove.mutate(document.id))} aria-label={t("clinic.documents.remove", { name: document.name })}><Trash2 size={15} /></Button>
                </li>
              ))}
            </ul>
          )}
          <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
            <FormField label={t("clinic.documents.kind")}>
              {(id) => (
                <select id={id} value={kind} onChange={(e) => setKind(e.target.value as DocumentKind)} className={inputClassName(false, "bg-white")}>
                  {DOCUMENT_KINDS.map((value) => <option key={value} value={value}>{t(`clinic.documents.kinds.${value}`)}</option>)}
                </select>
              )}
            </FormField>
            <FilePicker
              rules={DOCUMENT_RULES}
              disabled={add.isPending}
              label={add.isPending ? t("upload.uploading") : t("clinic.form.chooseDocument")}
              hint={t("upload.documentHint")}
              onPick={([file]) => guard(() => add.mutate({ kind, file }))}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
