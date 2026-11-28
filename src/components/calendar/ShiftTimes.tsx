import { Clock } from "lucide-react";
import { SHIFTS, type useOpenShifts } from "../../lib/clinicSlots";
import { useBookingText } from "../booking/useBookingText";

/** "Morning (08:00–12:00)  Afternoon (13:00–17:00)", as far as the clinic entered its times. */
export default function ShiftTimes({ times }: { times: ReturnType<typeof useOpenShifts>["times"] }) {
  const { shift } = useBookingText();
  const known = SHIFTS.filter((name) => times[name]);
  if (!known.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-gray-600">
      {known.map((name) => (
        <li key={name} className="flex items-center gap-1.5">
          <Clock size={13} className="shrink-0 text-sky-500" /> {shift({ shift: name, start_time: times[name]!.start, end_time: times[name]!.end })}
        </li>
      ))}
    </ul>
  );
}
