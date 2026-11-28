import { useId, useState } from "react";
import { Upload } from "lucide-react";
import { useTranslation } from "react-i18next";

type Props = {
  label: string;
  hint?: string;
  rules: { types: string[]; maxMb: number };
  multiple?: boolean;
  disabled?: boolean;
  error?: string;
  /** Only called with files that pass the rules. */
  onPick: (files: File[]) => void;
};

/** Upload area that checks type and size before anything is sent. */
export default function FilePicker({ label, hint, rules, multiple, disabled, error, onPick }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [problem, setProblem] = useState("");
  const [isOver, setIsOver] = useState(false);

  const accept = (list: FileList | null) => {
    const files = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
    if (!files.length) return;
    const bad = files.find((file) => !rules.types.includes(file.type));
    const big = files.find((file) => file.size > rules.maxMb * 1024 * 1024);
    if (bad) return setProblem(t("upload.wrongType", { name: bad.name }));
    if (big) return setProblem(t("upload.tooLarge", { name: big.name, max: rules.maxMb }));
    setProblem("");
    onPick(files);
  };

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsOver(false);
          if (!disabled) accept(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed p-5 text-center transition focus-within:border-sky-400 ${
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-sky-400 hover:bg-sky-50/40"
        } ${isOver ? "border-sky-400 bg-sky-50/40" : problem || error ? "border-red-300" : "border-gray-200 bg-gray-50/50"}`}
      >
        <Upload size={22} className="text-sky-500" />
        <span className="text-sm font-semibold break-all text-gray-700">{label}</span>
        {hint && <span className="text-xs text-gray-500">{hint}</span>}
        <input
          id={id}
          type="file"
          className="sr-only"
          accept={rules.types.join(",")}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            accept(e.target.files);
            e.target.value = ""; // allow picking the same file again
          }}
        />
      </label>
      {(problem || error) && <p role="alert" className="mt-1 text-xs text-red-500">{problem || error}</p>}
    </div>
  );
}
