import React, { Fragment, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLegalDocuments, type LegalAudience } from "../../lib/legalApi";
import LegalDocumentModal from "./LegalDocumentModal";

type Props = {
  audience: LegalAudience;
  /** Plain text shown while loading or if no documents are published. */
  fallback?: string;
};


/**
 * Inline links to every current legal document for an audience, e.g.
 * "Terms and Conditions and Privacy Policy". Each opens in a modal. New
 * document types added by an admin appear here automatically.
 */
const LegalLinks: React.FC<Props> = ({ audience, fallback }) => {
  const { t } = useTranslation();
  const { data: documents } = useLegalDocuments(audience);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const close = useCallback(() => setOpenSlug(null), []);

  if (!documents?.length) return <>{fallback ?? t("legal.fallback")}</>;

  /** "A, B and C" */
  const separator = (index: number, count: number) =>
    index === 0 ? "" : index === count - 1 ? t("legal.listLastSeparator") : t("legal.listSeparator");

  return (
    <>
      {documents.map((doc, index) => (
        <Fragment key={doc.slug}>
          {separator(index, documents.length)}
          <button
            type="button"
            onClick={(e) => {
              // Inside a <label>: open the document, don't toggle the checkbox.
              e.preventDefault();
              e.stopPropagation();
              setOpenSlug(doc.slug);
            }}
            className="font-medium text-blue-600 hover:underline"
          >
            {doc.title}
          </button>
        </Fragment>
      ))}
      <LegalDocumentModal slug={openSlug} onClose={close} />
    </>
  );
};

export default LegalLinks;
