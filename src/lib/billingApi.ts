/** The clinic's Commission & Billing (backend: apps/billing). Amounts are text with 2 decimals. */
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiGet, apiGetFile, apiPostJson } from "./apiClient";
import { useAuthStore } from "../store/authStore";

/** open → overdue (past due, in the grace period) → late (clinic hidden); or paid / cancelled. */
export type InvoiceStage = "open" | "overdue" | "late" | "paid" | "cancelled";
export type PaymentStatus = "pending" | "succeeded" | "failed" | "cancelled" | "expired";
export type CommissionStatus = "pending" | "invoiced" | "paid" | "disputed" | "adjusted";

export type CommissionLine = {
  id: number;
  booking_id: number;
  booking_number: string;
  completed_at: string;
  sessions: number;
  treatment_amount: string;
  rate: string;
  amount: string;
  currency: string;
  status: CommissionStatus;
};

export type Payment = {
  id: number;
  invoice_id: number;
  invoice_number: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  created_at: string;
  updated_at: string;
};

export type Invoice = {
  id: number;
  number: string;
  period_start: string;
  period_end: string;
  total: string;
  currency: string;
  status: "unpaid" | "paid" | "void";
  stage: InvoiceStage;
  issued_at: string;
  due_at: string;
  grace_ends_at: string;
  paid_at: string | null;
};

export type InvoiceDetails = Invoice & {
  treatment_total: string;
  commission_total: string;
  adjustment_total: string;
  lines: CommissionLine[];
  adjustments: { id: number; reason: string; amount: string; created_at: string }[];
  payments: Payment[];
};

export type BillingOverview = {
  status: "active" | "suspended";
  suspended_at: string | null;
  commission_rate: string;
  currency: string;
  minimum_invoice: string;
  outstanding: string;
  unpaid_invoices: number;
  overdue: boolean;
  next_due_at: string | null;
  grace_ends_at: string | null;
  generated: string;
  paid: string;
  not_invoiced: string;
  not_invoiced_lines: CommissionLine[];
};

const useBillingQuery = <T,>(path: string, enabled = true, refetchInterval?: number) => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["billing", userId, path],
    queryFn: () => apiGet<T>(path, { accessToken }),
    enabled: Boolean(accessToken) && enabled,
    refetchInterval,
  });
};

export const useBillingOverview = () => useBillingQuery<BillingOverview>("/billing/overview/");
export const useInvoices = () => useBillingQuery<Invoice[]>("/billing/invoices/");
export const usePayments = () => useBillingQuery<Payment[]>("/billing/payments/");
/** While a payment is being confirmed, ask again every few seconds. */
export const useInvoice = (id: number | null, isConfirming = false) =>
  useBillingQuery<InvoiceDetails>(`/billing/invoices/${id}/`, id !== null, isConfirming ? 3000 : undefined);

/** Opens Stripe's payment page. The invoice is paid once Stripe confirms it to the backend. */
export const usePayInvoice = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useMutation({
    mutationFn: (id: number) => apiPostJson<{ url: string }>(`/billing/invoices/${id}/pay/`, {}, { accessToken }),
    onSuccess: ({ url }) => window.location.assign(url),
  });
};

export const useDownloadInvoice = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useMutation({
    mutationFn: async (invoice: Pick<Invoice, "id" | "number">) => {
      const file = await apiGetFile(`/billing/invoices/${invoice.id}/pdf/`, { accessToken });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `${invoice.number}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    },
  });
};
