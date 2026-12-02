"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FundingDownloadIcon, FundingPreviewIcon } from "./FundingIcons";

const formats = ["docx", "pdf", "xlsx", "md"];

export default function FundingTemplateTable({ rows }) {
  const [preview, setPreview] = useState(null);
  const [savedCopy, setSavedCopy] = useState(null);
  const dialog = useRef(null);
  const worksheet = useRef(null);
  const worksheetChanged = useRef(false);
  const closeButton = useRef(null);
  const trigger = useRef(null);

  const requestClose = useCallback(() => {
    if (!dialog.current?.open) return;
    if (worksheetChanged.current &&
      !window.confirm("Close this worksheet? Any answers you haven’t saved will be lost.")) return;
    dialog.current.close();
  }, []);

  useEffect(() => {
    function handleWorksheetMessage(event) {
      if (event.origin !== window.location.origin || event.source !== worksheet.current?.contentWindow) return;
      if (event.data?.type === "funding-worksheet-dirty" && typeof event.data.dirty === "boolean") {
        worksheetChanged.current = event.data.dirty;
      }
      if (event.data?.type === "funding-worksheet-close") requestClose();
      if (event.data?.type === "funding-worksheet-download") {
        const { href, filename } = event.data;
        if (typeof href !== "string" || !href.startsWith(`blob:${window.location.origin}/`) ||
          typeof filename !== "string" || !/^\d{2}_[A-Za-z0-9_]+-answers\.json$/.test(filename)) return;
        setSavedCopy({ href, filename });
        const link = document.createElement("a");
        link.href = href;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
      }
    }
    window.addEventListener("message", handleWorksheetMessage);
    return () => window.removeEventListener("message", handleWorksheetMessage);
  }, [requestClose]);

  useEffect(() => {
    if (!preview || dialog.current.open) return;
    dialog.current.showModal();
    closeButton.current.focus();
  }, [preview]);

  function openPreview(event, row) {
    if (
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      typeof dialog.current?.showModal !== "function"
    ) return;

    event.preventDefault();
    trigger.current = event.currentTarget;
    setPreview(row);
  }

  function closePreview() {
    worksheetChanged.current = false;
    setPreview(null);
    setSavedCopy(null);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="funding-library-table">
        <table className="funding-template-table" role="table">
          <caption className="sr-only">Funding templates by file format</caption>
          <thead className="sr-only">
            <tr role="row">
              <th scope="col">Template</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => (
              <tr key={row.id} id={`template-${row.id}`} role="row">
                <th className="funding-template-summary" scope="row" role="rowheader" aria-labelledby={`template-title-${row.id}`}>
                  <span className="funding-template-number" aria-hidden="true">{row.id}</span>
                  <span className="funding-template-title" id={`template-title-${row.id}`}>{row.title}</span>
                  <p className="funding-template-audience">{row.audience}</p>
                  <p>{row.description}</p>
                </th>
                <td className="funding-template-action-cell" role="cell">
                  <div className="funding-template-actions">
                    <a
                      className="funding-file-action funding-format-action funding-preview-action"
                      href={row.previewHref}
                      target="_blank"
                      rel="noopener"
                      aria-haspopup="dialog"
                      aria-label={`Open fillable worksheet for ${row.title}`}
                      title={`Open fillable worksheet for ${row.title}`}
                      onClick={(event) => openPreview(event, row)}
                    >
                      <FundingPreviewIcon />
                      Preview
                    </a>
                    <div className="funding-format-group" role="group" aria-label={`Download ${row.title}`}>
                    {formats.map((format) => {
                      const { href, descriptor } = row.downloads[format];
                      return (
                        <a
                          key={format}
                          className="funding-file-action funding-format-action"
                          href={href}
                          download
                          aria-label={`Download ${row.title} as ${descriptor}`}
                          title={descriptor}
                        >
                          <FundingDownloadIcon />
                          {format.toUpperCase()}
                        </a>
                      );
                    })}
                    </div>
                    <Link
                      className="funding-file-action funding-format-action funding-help-action"
                      href={row.helpHref}
                      aria-label={`Help? ${row.title}`}
                    >
                      Help?
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dialog
        className="funding-template-dialog"
        ref={dialog}
        aria-labelledby="funding-preview-title"
        onClose={closePreview}
        onCancel={(event) => {
          event.preventDefault();
          requestClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) requestClose();
        }}
      >
        {preview && (
          <div className="funding-preview-panel">
            <header className="funding-preview-header">
              <div>
                <h3 id="funding-preview-title">{preview.title}</h3>
                <div className="funding-preview-links">
                  <a href={preview.previewHref} target="_blank" rel="noopener">Open a blank copy in a new tab</a>
                  {savedCopy && <a href={savedCopy.href} download={savedCopy.filename}>Download saved copy</a>}
                </div>
              </div>
              <button
                className="funding-file-action funding-preview-close"
                type="button"
                aria-label="Close preview"
                onClick={requestClose}
                ref={closeButton}
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>
            <iframe
              className="funding-preview-document"
              ref={worksheet}
              referrerPolicy="no-referrer"
              src={preview.previewHref}
              title={`${preview.title} fillable worksheet`}
            />
          </div>
        )}
      </dialog>
    </>
  );
}
