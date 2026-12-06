"use client";

import { useId, useRef } from "react";

export default function AgreementPreview({ children, pdfUrl, title }) {
  const dialog = useRef(null);
  const titleId = useId();

  function openPreview(event) {
    const modal = dialog.current;
    if (!modal?.showModal || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    event.currentTarget.focus();
    modal.showModal();
  }

  return (
    <>
      <p className="nda-preview-trigger">
        <a className="pd-text-link" href={pdfUrl} target="_blank" rel="noopener" aria-haspopup="dialog" onClick={openPreview}>
          Read the agreement
        </a>
      </p>
      <dialog className="nda-preview" ref={dialog} aria-labelledby={titleId} closedby="any">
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
    </>
  );
}
