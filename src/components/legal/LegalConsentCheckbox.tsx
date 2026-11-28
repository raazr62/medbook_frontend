import React from "react";
import { Trans } from "react-i18next";
import type { LegalAudience } from "../../lib/legalApi";
import LegalLinks from "./LegalLinks";

type Props = {
  audience: LegalAudience;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
};

/** One consent checkbox covering every current legal document for an audience. */
const LegalConsentCheckbox: React.FC<Props> = ({ audience, checked, onChange, error }) => (
  <div>
    <label className="flex items-start gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={!!error}
        className="mt-1 w-4 h-4 shrink-0 accent-blue-600 border-gray-300 rounded"
      />
      <span className="text-sm text-gray-600">
        <Trans i18nKey="legal.agree" components={{ legal: <LegalLinks audience={audience} /> }} />
      </span>
    </label>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default LegalConsentCheckbox;
