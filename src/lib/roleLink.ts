import { useAuthStore } from "../store/authStore";
import { useMyClinic } from "./clinicPortalApi";

const LINKS = {
  listYourClinic: "/list-your-clinic",
  clinicDashboard: "/clinic-dashboard",
  finishRegistration: "/list-your-clinic",
  myBookings: "/user-account?tab=booking",
} as const;

/** The labels are translations: nav.<id> */
export type RoleLink = { id: keyof typeof LINKS; to: string; /** New booking requests. */ count: number };

/** The menu, footer and banner link that fits who is looking; `null` for admins. */
export const useRoleLink = (): RoleLink | null => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role?.toUpperCase());
  const { data: clinic } = useMyClinic();
  const link = (id: keyof typeof LINKS, count = 0) => ({ id, to: LINKS[id], count });

  if (!isAuthenticated) return link("listYourClinic");
  if (role === "ADMIN" || role === "SUPERADMIN") return null;
  if (role !== "CLINIC_OWNER") return link("myBookings");
  // `null`: signed up without a clinic. While it is loading, the dashboard is the usual answer.
  return clinic === null ? link("finishRegistration") : link("clinicDashboard", clinic?.pending_bookings);
};
