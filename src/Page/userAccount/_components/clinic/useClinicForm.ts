import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getApiErrorField } from "../../../../lib/authApi";
import { updateClinic, useClinicAction, type ClinicDetailsInput, type MyClinic } from "../../../../lib/clinicPortalApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { useLiveEditGuard } from "./liveEdit";

type Fields = Record<string, string | string[]>;
export type TextKey<Form> = { [K in keyof Form]: Form[K] extends string ? K : never }[keyof Form];

type Options<Form> = {
  toForm: (clinic: MyClinic) => Form;
  required: TextKey<Form>[];
  /** Extra checks; returns the fields with a message. */
  validate?: (form: Form) => Partial<Record<keyof Form, string>>;
  /** Fields sent as `null` when empty. */
  nullable?: (keyof Form)[];
};

/** One editable part of the clinic: only what changed is sent, after the live-edit warning. */
export const useClinicForm = <Form extends Fields>(
  clinic: MyClinic,
  { toForm, required, validate, nullable = [] }: Options<Form>
) => {
  const { t } = useTranslation();
  const guard = useLiveEditGuard();
  const save = useClinicAction(updateClinic);
  const [form, setForm] = useState<Form>(() => toForm(clinic));
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [saved, setSaved] = useState(false);

  const original = toForm(clinic);
  const changed = (Object.keys(form) as (keyof Form)[]).filter(
    (key) => JSON.stringify(form[key]) !== JSON.stringify(original[key])
  );

  const setFields = (values: Partial<Form>) => {
    setForm((current) => ({ ...current, ...values }));
    setErrors((current) => {
      const next = { ...current };
      (Object.keys(values) as (keyof Form)[]).forEach((key) => delete next[key]);
      return next;
    });
    setSaved(false);
  };
  const set = <K extends keyof Form>(field: K, value: Form[K]) => setFields({ [field]: value } as unknown as Partial<Form>);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = validate?.(form) ?? {};
    required.forEach((field) => {
      if (!(form[field] as string).trim()) found[field] = t("validation.required");
    });
    setErrors(found);
    if (Object.keys(found).length || !changed.length) return;

    const input = Object.fromEntries(
      changed.map((key) => [key, nullable.includes(key) && !form[key].length ? null : form[key]])
    ) as ClinicDetailsInput;
    guard(() =>
      save.mutate(input, {
        onSuccess: () => setSaved(true),
        onError: (error) => {
          const field = getApiErrorField<string>(error, "field");
          if (field && field in form) setErrors({ [field]: errorMessage(error, "") } as typeof errors);
        },
      })
    );
  };

  const discard = () => {
    setForm(original);
    setErrors({});
  };

  return { form, errors, set, setFields, submit, discard, changed, save, saved };
};
