import { useEffect, useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { CreditCard, Download, Loader2, Receipt, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Dialog from "../../../../components/common/Dialog";
import { Alert, Button, Card, EmptyState, Skeleton } from "../../../../components/common/ui";
import {
  useBillingOverview,
  useDownloadInvoice,
  useInvoice,
  useInvoices,
  usePayInvoice,
  usePayments,
  type CommissionLine,
  type Invoice,
  type InvoiceStage,
} from "../../../../lib/billingApi";
import { errorMessage } from "../../../../lib/errorMessage";
import { formatMoney } from "../../../../lib/money";

const STAGE_CLASS: Record<InvoiceStage, string> = {
  open: "bg-sky-50 text-sky-700 ring-sky-200",
  overdue: "bg-amber-50 text-amber-800 ring-amber-200",
  late: "bg-red-50 text-red-700 ring-red-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-gray-100 text-gray-600 ring-gray-200",
};
const CONFIRM_FOR_MS = 60_000;

function useFormat() {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "en";
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  // Deadlines are end of day UTC: shown in the clinic's own clock.
  const moment = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  return {
    money: (amount: string, currency: string) => formatMoney(amount, locale, currency),
    day: (value: string) => date.format(new Date(value.length === 10 ? `${value}T00:00:00` : value)),
    moment: (value: string) => moment.format(new Date(value)),
  };
}

function StageBadge({ stage }: { stage: InvoiceStage }) {
  const { t } = useTranslation();
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${STAGE_CLASS[stage]}`}>{t(`billing.stage.${stage}`)}</span>;
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-bold break-words text-gray-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function Lines({ lines, currency }: { lines: CommissionLine[]; currency: string }) {
  const { t } = useTranslation();
  const format = useFormat();
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[520px] text-sm">
        <thead className="text-start text-xs text-gray-500">
          <tr>
            {(["booking", "completed", "sessions", "treatment", "rate", "commission"] as const).map((key) => (
              <th key={key} className={`pb-2 font-medium ${key === "booking" || key === "completed" ? "text-start" : "text-end"}`}>{t(`billing.line.${key}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {lines.map((line) => (
            <tr key={line.id}>
              <td className="py-2 font-medium text-gray-900"><bdi>{line.booking_number}</bdi></td>
              <td className="py-2 text-gray-600">{format.day(line.completed_at)}</td>
              <td className="py-2 text-end text-gray-600">{line.sessions}</td>
              <td className="py-2 text-end text-gray-600">{format.money(line.treatment_amount, currency)}</td>
              <td className="py-2 text-end text-gray-600">{Number(line.rate)}%</td>
              <td className="py-2 text-end font-semibold text-gray-900">{format.money(line.amount, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InvoiceDialog({ id, confirming, onClose }: { id: number; confirming: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const format = useFormat();
  const titleId = useId();
  const queryClient = useQueryClient();
  const [isAsking, setIsAsking] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const invoice = useInvoice(id, confirming && !isSlow);
  const pay = usePayInvoice();
  const download = useDownloadInvoice();
  const data = invoice.data;
  const isPaid = data?.status === "paid";

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setIsSlow(true), CONFIRM_FOR_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  // Once Stripe's confirmation arrived, the other lists change too.
  useEffect(() => {
    if (isPaid && confirming) queryClient.invalidateQueries({ queryKey: ["billing"] });
  }, [isPaid, confirming, queryClient]);

  const money = (amount: string) => format.money(amount, data?.currency ?? "usd");
  const busy = pay.isPending || pay.isSuccess;

  return (
    <Dialog labelledBy={titleId} onClose={onClose} isBusy={busy} className="max-w-2xl overflow-hidden">
      <div className="flex max-h-[92vh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold break-words text-gray-900">{data?.number ?? t("billing.invoices.title")}</h2>
            {data && (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <StageBadge stage={data.stage} />
                <span>{t("billing.invoices.period", { start: format.day(data.period_start), end: format.day(data.period_end) })}</span>
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label={t("common.close")} className="cursor-pointer rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={20} /></button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {invoice.isLoading && <Skeleton rows={1} />}
          {invoice.isError && <Alert tone="error">{errorMessage(invoice.error, t("billing.loadFailed"))}</Alert>}
          {confirming && !isPaid && data && (
            <p role="status" className="flex items-start gap-2 rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-sm text-sky-800">
              {!isSlow && <Loader2 size={17} className="mt-0.5 shrink-0 animate-spin" />}
              {t(isSlow ? "billing.pay.slow" : "billing.pay.confirming")}
            </p>
          )}
          {confirming && isPaid && data && <Alert tone="success">{t("billing.pay.done", { number: data.number })}</Alert>}
          {data && (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {(
                  [
                    ["issued", data.issued_at],
                    ["due", data.due_at],
                    ["graceEnds", data.status === "unpaid" ? data.grace_ends_at : null],
                    ["paid", data.paid_at],
                  ] as const
                ).map(([key, value]) => value && (
                  <div key={key}>
                    <dt className="text-xs text-gray-500">{t(`billing.details.${key}`)}</dt>
                    <dd className="font-medium text-gray-900">{format.moment(value)}</dd>
                  </div>
                ))}
              </dl>
              {data.lines.length > 0 && <Lines lines={data.lines} currency={data.currency} />}
              {data.adjustments.length > 0 && (
                <section>
                  <h3 className="mb-2 text-sm font-bold text-gray-900">{t("billing.details.adjustmentsTitle")}</h3>
                  <ul className="divide-y divide-gray-100 text-sm">
                    {data.adjustments.map((item) => (
                      <li key={item.id} className="flex justify-between gap-3 py-2">
                        <span className="min-w-0 break-words text-gray-600">{item.reason}</span>
                        <span className="shrink-0 font-semibold text-gray-900">{money(item.amount)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <dl className="space-y-1.5 rounded-2xl bg-gray-50 p-4 text-sm">
                {(["treatments", "commission", "adjustments"] as const).map((key) => (
                  <div key={key} className="flex justify-between gap-3 text-gray-600">
                    <dt>{t(`billing.details.${key}`)}</dt>
                    <dd>{money({ treatments: data.treatment_total, commission: data.commission_total, adjustments: data.adjustment_total }[key])}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
                  <dt>{t("billing.details.total")}</dt>
                  <dd>{money(data.total)}</dd>
                </div>
              </dl>
              {isAsking && (
                <div className="space-y-2 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
                  <p className="font-semibold">{t("billing.pay.confirmTitle", { number: data.number })}</p>
                  <p>{t("billing.pay.confirmText", { amount: money(data.total) })}</p>
                </div>
              )}
              {pay.isError && <Alert tone="error">{errorMessage(pay.error, t("billing.pay.failed"))}</Alert>}
              {download.isError && <Alert tone="error">{errorMessage(download.error, t("billing.loadFailed"))}</Alert>}
            </>
          )}
        </div>

        {data && (
          <footer className="flex flex-wrap justify-end gap-2 border-t border-gray-100 px-5 py-4">
            <Button tone="soft" onClick={() => download.mutate(data)} disabled={download.isPending}>
              {download.isPending ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} {t("billing.pdf")}
            </Button>
            {data.status === "unpaid" && !(confirming && !isSlow) &&
              (isAsking ? (
                <>
                  <Button tone="soft" onClick={() => setIsAsking(false)} disabled={busy}>{t("billing.pay.back")}</Button>
                  <Button onClick={() => pay.mutate(data.id)} disabled={busy}>
                    {busy ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
                    {t(busy ? "billing.pay.starting" : "billing.pay.confirm")}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsAsking(true)}><CreditCard size={15} /> {t("billing.pay.button")}</Button>
              ))}
          </footer>
        )}
      </div>
    </Dialog>
  );
}

function InvoiceRow({ invoice, onOpen }: { invoice: Invoice; onOpen: () => void }) {
  const { t } = useTranslation();
  const format = useFormat();
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-2xl px-3 py-3 text-start hover:bg-sky-50 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)_8rem]"
      >
        <span className="min-w-0">
          <span className="block font-semibold break-words text-gray-900">{invoice.number}</span>
          <span className="block text-xs text-gray-500">{t("billing.invoices.period", { start: format.day(invoice.period_start), end: format.day(invoice.period_end) })}</span>
        </span>
        <span className="text-end font-bold text-gray-900 sm:text-start">{format.money(invoice.total, invoice.currency)}</span>
        <span className="text-xs text-gray-500">
          {invoice.paid_at
            ? t("billing.invoices.paidOn", { date: format.day(invoice.paid_at) })
            : t("billing.invoices.due", { date: format.moment(invoice.due_at) })}
        </span>
        <span className="justify-self-end"><StageBadge stage={invoice.stage} /></span>
      </button>
    </li>
  );
}

/** The clinic's commission, weekly invoices and payments. */
export default function ClinicBilling() {
  const { t } = useTranslation();
  const format = useFormat();
  const [searchParams, setSearchParams] = useSearchParams();
  const overview = useBillingOverview();
  const invoices = useInvoices();
  const payments = usePayments();
  // Back from Stripe (or from an email): ?invoice=<id>&payment=done|cancelled
  const [returnedTo] = useState(() => Number(searchParams.get("invoice")) || null);
  const [openId, setOpenId] = useState(returnedTo);
  const [paymentResult] = useState(() => searchParams.get("payment"));

  useEffect(() => {
    if (searchParams.has("payment") || searchParams.has("invoice")) {
      const next = new URLSearchParams(searchParams);
      next.delete("payment");
      next.delete("invoice");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  if (overview.isLoading) return <Skeleton rows={3} />;
  if (overview.isError || !overview.data)
    return <Alert tone="error">{errorMessage(overview.error, t("billing.loadFailed"))}</Alert>;

  const data = overview.data;
  const money = (amount: string) => format.money(amount, data.currency);

  return (
    <div className="space-y-6">
      {data.status === "suspended" ? (
        <Alert tone="error">{t("billing.suspended")}</Alert>
      ) : (
        data.overdue && data.grace_ends_at && (
          <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            {t("billing.overdue", { date: format.moment(data.grace_ends_at) })}
          </p>
        )
      )}
      {paymentResult === "cancelled" && <Alert tone="error">{t("billing.pay.cancelled")}</Alert>}

      <Card title={t("billing.title")} text={t("billing.intro", { rate: Number(data.commission_rate) })}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Stat label={t("billing.stats.outstanding")} value={money(data.outstanding)} hint={t("billing.stats.unpaid", { count: data.unpaid_invoices })} />
          <Stat label={t("billing.stats.nextDue")} value={data.next_due_at ? format.moment(data.next_due_at) : t("billing.stats.none")} />
          <Stat label={t("billing.stats.rate")} value={`${Number(data.commission_rate)}%`} />
          <Stat label={t("billing.stats.notInvoiced")} value={money(data.not_invoiced)} />
          <Stat label={t("billing.stats.generated")} value={money(data.generated)} />
          <Stat label={t("billing.stats.paid")} value={money(data.paid)} />
        </div>
        <p className="mt-3 text-xs text-gray-500">{t("billing.timeNote")}</p>
      </Card>

      <Card title={t("billing.invoices.title")}>
        {invoices.isLoading && <Skeleton rows={1} />}
        {invoices.isError && <Alert tone="error">{errorMessage(invoices.error, t("billing.loadFailed"))}</Alert>}
        {invoices.data?.length === 0 && (
          <EmptyState icon={<Receipt size={22} />} title={t("billing.invoices.empty")} text={t("billing.invoices.emptyText")} />
        )}
        {Boolean(invoices.data?.length) && (
          <ul className="-mx-3 divide-y divide-gray-100">
            {invoices.data?.map((invoice) => <InvoiceRow key={invoice.id} invoice={invoice} onOpen={() => setOpenId(invoice.id)} />)}
          </ul>
        )}
      </Card>

      {data.not_invoiced_lines.length > 0 && (
        <Card title={t("billing.upcoming.title")} text={t("billing.upcoming.text", { minimum: money(data.minimum_invoice) })}>
          <Lines lines={data.not_invoiced_lines} currency={data.currency} />
        </Card>
      )}

      <Card title={t("billing.payments.title")}>
        {payments.isError && <Alert tone="error">{errorMessage(payments.error, t("billing.loadFailed"))}</Alert>}
        {payments.data?.length === 0 && <p className="text-sm text-gray-500">{t("billing.payments.empty")}</p>}
        {Boolean(payments.data?.length) && (
          <ul className="divide-y divide-gray-100 text-sm">
            {payments.data?.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                <span className="min-w-0">
                  <span className="block font-semibold text-gray-900">{payment.invoice_number}</span>
                  <span className="block text-xs text-gray-500">{format.moment(payment.created_at)}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900">{format.money(payment.amount, payment.currency)}</span>
                  <span className="text-xs text-gray-600">{t(`billing.paymentStatus.${payment.status}`)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {openId !== null && (
        <InvoiceDialog id={openId} confirming={paymentResult === "done" && openId === returnedTo} onClose={() => setOpenId(null)} />
      )}
    </div>
  );
}
