"use client";

import { useId } from "react";

const dialogId = "nda-agreement-preview";

export function AgreementPreviewLink({ pdfUrl }) {
  function openPreview(event) {
    const modal = document.getElementById(dialogId);
    if (!modal?.showModal || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    event.currentTarget.focus();
    modal.showModal();
  }

  return (
    <a
      className="nda-preview-trigger"
      href={pdfUrl}
      target="_blank"
      rel="noopener"
      aria-haspopup="dialog"
      aria-controls={dialogId}
      onClick={openPreview}
    >
      Read the Agreement
    </a>
  );
}

export default function AgreementPreview({ children, pdfUrl, title }) {
  const titleId = useId();

  return (
    <dialog className="nda-preview" id={dialogId} aria-labelledby={titleId} closedby="any">
      <div className="nda-preview-layout">
        <header className="nda-preview-toolbar">
          <a className="pd-text-link" href={pdfUrl} target="_blank" rel="noopener">Open blank PDF</a>
          <form method="dialog">
            <button type="submit" autoFocus>Close</button>
          </form>
        </header>
        <div className="nda-preview-scroll" tabIndex={0} role="region" aria-label="Agreement text">
          <article className="nda-preview-text">
            <h2 id={titleId}>{title}</h2>
            {children}
          </article>
        </div>
      </div>
    </dialog>
  );
}
