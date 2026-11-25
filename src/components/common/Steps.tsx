type Props = { labels: string[]; /** Starts at 1. */ current: number };

/** "1. Account  2. Clinic  3. Licence" with a progress bar. */
export default function Steps({ labels, current }: Props) {
  return (
    <div className="mb-6">
      <ol className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold">
        {labels.map((label, index) => (
          <li
            key={label}
            aria-current={current === index + 1 ? "step" : undefined}
            className={current > index ? "text-sky-600" : "text-gray-400"}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-sky-500 transition-all duration-300"
          style={{ width: `${(current / labels.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
