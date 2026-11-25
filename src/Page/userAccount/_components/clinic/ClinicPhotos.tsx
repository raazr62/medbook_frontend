import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import FilePicker from "../../../../components/form/FilePicker";
import {
  MAX_PHOTOS,
  PHOTO_RULES,
  addPhotos,
  deletePhoto,
  reorderPhotos,
  useClinicAction,
  type MyClinic,
} from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useLiveEditGuard } from "./liveEdit";
import { Alert, Card, EmptyState } from "../../../../components/common/ui";

const iconButton =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/95 text-gray-700 shadow-sm transition hover:bg-white disabled:opacity-40";

export default function ClinicPhotos({ clinic }: { clinic: MyClinic }) {
  const { t } = useTranslation();
  const guard = useLiveEditGuard();
  const add = useClinicAction(addPhotos);
  const remove = useClinicAction(deletePhoto);
  const reorder = useClinicAction(reorderPhotos);
  const photos = clinic.profile.images;
  const busy = add.isPending || remove.isPending || reorder.isPending;
  const failed = [add, remove, reorder].find((action) => action.isError);
  const left = MAX_PHOTOS - photos.length;

  const move = (index: number, to: number) => {
    const order = photos.map((photo) => photo.id);
    order.splice(to, 0, ...order.splice(index, 1));
    guard(() => reorder.mutate(order));
  };

  return (
    <Card title={t("clinic.photos.title")} text={t("clinic.photos.text", { count: photos.length, max: MAX_PHOTOS })}>
      <div className="space-y-5">
        {failed && <Alert tone="error">{errorMessage(failed.error, t("clinic.saveFailed"))}</Alert>}
        {photos.length === 0 ? (
          <EmptyState icon={<ImagePlus size={22} />} title={t("clinic.photos.empty")} text={t("clinic.photos.emptyText")} />
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {photos.map((photo, index) => (
              <li key={photo.id} className="group relative overflow-hidden rounded-2xl bg-gray-100">
                <img src={photo.image_url} alt={t("clinic.photos.alt", { number: index + 1 })} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                {index === 0 && (
                  <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-gray-800">
                    <Star size={11} className="text-amber-500" /> {t("clinic.photos.cover")}
                  </span>
                )}
                <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1">
                  <span className="flex gap-1">
                    <button type="button" className={iconButton} disabled={busy || index === 0} onClick={() => move(index, index - 1)} aria-label={t("clinic.photos.moveBack")}>
                      <ArrowLeft size={15} className="rtl:rotate-180" />
                    </button>
                    <button type="button" className={iconButton} disabled={busy || index === photos.length - 1} onClick={() => move(index, index + 1)} aria-label={t("clinic.photos.moveForward")}>
                      <ArrowRight size={15} className="rtl:rotate-180" />
                    </button>
                  </span>
                  <button type="button" className={`${iconButton} !text-red-600`} disabled={busy} onClick={() => guard(() => remove.mutate(photo.id))} aria-label={t("clinic.photos.remove")}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {left > 0 && (
          <FilePicker
            multiple
            disabled={busy}
            rules={PHOTO_RULES}
            label={add.isPending ? t("upload.uploading") : t("clinic.photos.add")}
            hint={t("upload.photoHint", { max: PHOTO_RULES.maxMb })}
            onPick={(files) => guard(() => add.mutate(files.slice(0, left)))}
          />
        )}
      </div>
    </Card>
  );
}
