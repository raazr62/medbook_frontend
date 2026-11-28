import {
  CalendarDays,
  FileText,
  Heart,
  HelpCircle,
  Landmark,
  MapPin,
  Plane,
  Salad,
  ShieldCheck,
  Ship,
  Stethoscope,
  Umbrella,
  Wallet,
  type LucideIcon,
} from "lucide-react";

/** The icons an admin can choose (backend: ResourcePage.Icon). */
const RESOURCE_ICONS: Record<string, LucideIcon> = {
  plane: Plane,
  umbrella: Umbrella,
  shield: ShieldCheck,
  ship: Ship,
  stethoscope: Stethoscope,
  landmark: Landmark,
  salad: Salad,
  help: HelpCircle,
  heart: Heart,
  map: MapPin,
  calendar: CalendarDays,
  document: FileText,
  wallet: Wallet,
};

export const resourceIcon = (name: string) => RESOURCE_ICONS[name] ?? FileText;
