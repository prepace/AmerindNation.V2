import Link from "next/link";
import schema from "@/lib/funding/template-schema.json";
import manifest from "@/lib/funding/download-manifest.json";
import { FundingDownloadIcon } from "./FundingIcons";
import FundingTemplateTable from "./FundingTemplateTable";
import "./library.css";

const root = "/downloads/funding-templates";
const library = "/resources/funding-templates";
const consultation = "/document-preparation-consultation";
const formatLabels = {
  docx: "DOCX · Editable document",
  pdf: "PDF · Print-ready",
  xlsx: "XLSX · Spreadsheet",
  md: "MD · Markdown text for AI agents",
};
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })
  .format(new Date(manifest.revised));

function fileSize(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

function DownloadActions() {
  return (
    <div className="pd-actions funding-download-actions">
      <a className="pd-button" href={`${root}/${manifest.zip.filename}`} download>
        <FundingDownloadIcon />
        Download All Templates (ZIP)
        <span className="funding-zip-size">{fileSize(manifest.zip.bytes)}</span>
      </a>
      <Link className="pd-button funding-help-button" href={consultation}>Help Me Fill These Out</Link>
    </div>
  );
}

const rows = schema.templates.map(({ id, title, description, audience, calculations }) => ({
  id,
  title,
  description,
  audience,
  previewHref: `${library}/preview/${id}`,
  helpHref: `${consultation}?template=${id}`,
  downloads: Object.fromEntries(manifest.files
    .filter((item) => item.templateId === id && Object.hasOwn(formatLabels, item.format))
    .map(({ format, path, bytes }) => [
      format,
      {
        href: `${root}/${path}`,
        descriptor: `${formatLabels[format]}${format === "xlsx" && calculations?.length ? " · Includes calculations" : ""} · ${fileSize(bytes)}`,
      },
    ])),
}));

export default function FundingLibrary({ compact = false }) {
  return (
    <section className="funding-section funding-library" id="templates" aria-labelledby="funding-library-title">
      <div className="pd-wrap">
        <h2 id="funding-library-title">Useful documents you can keep and reuse</h2>
        <p className="funding-lede">Use the ten blank templates at your own pace. If you’d like help, bring your existing materials to Amerind Nation. You can start a conversation with whatever you have.</p>

        {compact ? (
          <>
            <ol className="funding-index">
              {schema.templates.map(({ id, title }) => (
                <li key={id}><Link href={`${library}#template-${id}`}><span>{id}</span>{title}<span aria-hidden="true">→</span></Link></li>
              ))}
            </ol>
            <div className="pd-actions funding-download-actions">
              <Link className="pd-button" href={library}>Download Free Templates <span aria-hidden="true">→</span></Link>
            </div>
          </>
        ) : (
          <>
            <DownloadActions />
            <section className="funding-format-guide" aria-labelledby="funding-formats-title">
              <h3 id="funding-formats-title">Template formats</h3>
              <dl>
                <div><dt>Preview</dt><dd>View and fill out the worksheet online, then download or print it.</dd></div>
                <div><dt>DOCX</dt><dd>Type your answers in Word or a compatible editor.</dd></div>
                <div><dt>PDF</dt><dd>Print the worksheet or annotate it in a PDF editor.</dd></div>
                <div><dt>XLSX</dt><dd>Organize answers in a spreadsheet and calculate totals where labeled.</dd></div>
                <div><dt>MD</dt><dd>Use the plain-text Markdown worksheet with AI agents or edit it in a text editor.</dd></div>
              </dl>
            </section>
            <p className="funding-revision">Version {manifest.version} · Revised {date}</p>
            <FundingTemplateTable rows={rows} />
            <DownloadActions />
            <div className="funding-library-handoff">
              <div>
                <h3>Ready for help with your funding plan?</h3>
                <p>Start with your idea and the records you have. At the assessment, we’ll discuss the documents you need, the planning work involved, and the scope and fees for any engagement.</p>
              </div>
              <Link className="pd-text-link" href="/contact#booking">Start My Funding Plan <span aria-hidden="true">→</span></Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
