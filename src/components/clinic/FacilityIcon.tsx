import { ArrowLeftRight, CircleCheck, CircleParking, Coffee } from "lucide-react";

/** The matching icon, or a neutral check mark. */
export default function FacilityIcon({ label }: { label: string }) {
  const props = { size: 15, className: "shrink-0 text-gray-400" };
  if (/refreshment|meal/i.test(label)) return <Coffee {...props} />;
  if (/transfer/i.test(label)) return <ArrowLeftRight {...props} />;
  if (/parking/i.test(label)) return <CircleParking {...props} />;
  return <CircleCheck {...props} className="shrink-0 text-green-400" />;
}
