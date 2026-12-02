"""Build offline funding worksheets, then the public ZIP and site listing from the same source."""
from argparse import ArgumentParser
from html import escape
from pathlib import Path
import json
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
WORKSHEETS = ROOT / "src/lib/funding"
OUTPUT = ROOT / "public/downloads/funding-templates"
SCRIPT = Path(__file__).with_name("offline.js").read_text(encoding="utf-8")
STYLES = Path(__file__).with_name("offline.css").read_text(encoding="utf-8")
BASE = "https://www.amerindnation.com"
FORMATS = ("docx", "pdf", "xlsx", "md", "html")
ARCHIVE = "AN_Free_Borrower_Template_Pack.zip"
MANIFEST_NAME = "manifest.json"


def write_text(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def html_header(title):
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
  <title>{escape(title)}</title>
  <style>{STYLES}</style>
</head>"""


def make_form(template, catalog):
    title = escape(template["title"])
    filename = template["filename"]
    data = dict(template, version=catalog["version"])
    encoded = json.dumps(data, ensure_ascii=False).replace("<", r"\u003c")
    instructions = "\n".join(f"          <li>{escape(item)}</li>" for item in template["instructions"])
    calculations = template.get("calculations", [])
    formula_block = ""
    if calculations:
        entries = "".join(
            f"<li><strong>{escape(item['label'])}</strong> {escape(item['definition'])}</li>"
            for item in calculations
        )
        formula_block = f"""<section id="calculations">
      <h2>Calculation definitions</h2>
      <p>Calculate these totals manually here or use the spreadsheet version.</p>
      <ul>{entries}</ul>
    </section>"""
    return f"""{html_header(template["title"] + " | Amerind Nation")}
<body>
  <div id="screen-view">
    <header>
      <p class="brand">Amerind Nation LLC · Version {escape(catalog["version"])} · Revised {escape(catalog["revised"])}</p>
      <h1>{title}</h1>
      <p>{escape(template["description"])}</p>
    </header>
    <main>
      <div class="instructions">
        <h2>Before you start</h2>
        <ul>
{instructions}
        </ul>
        <p>Leave unknown values blank and explain gaps in the relevant notes. Use zero only when you know it is correct.</p>
        <p>This form works on your device. It does not send your answers to Amerind Nation. Use Save My Answers to keep a copy and Load Saved Answers to continue later. Your saved answers are an ordinary file. Keep them in a private location. Closing the page without saving may lose your work.</p>
      </div>
      <div class="controls" aria-label="Worksheet actions">
        <button type="button" id="save-answers">Save My Answers (.json)</button>
        <button type="button" class="secondary" id="load-answers">Load Saved Answers</button>
        <button type="button" class="secondary" id="export-md">Download Completed Markdown</button>
        <button type="button" class="secondary" id="print-answers">Print / Save as PDF</button>
        <button type="button" class="secondary" id="reset-answers">Reset answers</button>
        <input type="file" accept="application/json,.json" id="answers-file" hidden>
      </div>
      <p id="notice" role="status" aria-live="polite"></p>
      <noscript><p>Enable JavaScript to use this offline worksheet, or use the editable DOCX, spreadsheet, or print-ready PDF.</p></noscript>
      <div id="worksheet"></div>
      {formula_block}
    </main>
    <footer>
      <p>Need help preparing your documents? <a rel="noreferrer" href="{BASE}/document-preparation-consultation?template={escape(template["id"])}">Help Me Fill These Out</a></p>
    </footer>
  </div>
  <main id="print-view" aria-label="Printable answers"></main>
  <script type="application/json" id="definition">{encoded}</script>
  <script>{SCRIPT}</script>
</body>
</html>
"""


def index_document(templates, entries):
    sections = []
    labels = {"docx": "Editable document (DOCX)", "pdf": "Print-ready PDF",
              "xlsx": "Spreadsheet (XLSX)", "md": "Markdown text", "html": "Offline HTML form"}
    for template in templates:
        links = "".join(
            f'<li><a href="{escape(entry["path"])}">{labels[entry["format"]]}</a></li>'
            for entry in entries if entry["templateId"] == template["id"]
        )
        sections.append(f"<section><h2>{escape(template['title'])}</h2><ul>{links}</ul></section>")
    return f"""{html_header("Amerind Nation funding templates")}
<body>
<header><h1>Funding preparation templates</h1><p>Use the ten blank resources at your own pace.</p></header>
<main><p><a href="START_HERE.md">Start here</a> · <a href="manifest.json">File manifest</a></p>
{"".join(sections)}
</main></body></html>
"""


def add_entry(zip_file, name, content, revision):
    year, month, day = map(int, revision.split("-"))
    info = ZipInfo(name, (year, month, day, 0, 0, 0))
    info.compress_type = ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    zip_file.writestr(info, content)


def package(catalog):
    entries = []
    templates = catalog["templates"]
    for template in templates:
        filename = template["filename"]
        for extension in FORMATS:
            path = Path(filename, f"{filename}.{extension}")
            source = OUTPUT / path
            size = source.stat().st_size
            if size <= 0:
                raise ValueError(f"Empty download {path}")
            entries.append({"templateId": template["id"], "title": template["title"],
                            "format": extension, "version": catalog["version"],
                            "path": path.as_posix(), "bytes": size})

    actual = {path.relative_to(OUTPUT).as_posix() for path in OUTPUT.glob("*/*") if path.is_file()}
    expected = {entry["path"] for entry in entries}
    if actual != expected:
        raise ValueError(f"Unexpected or missing files in download folders: {actual ^ expected}")

    manifest = {"version": catalog["version"], "revised": catalog["revised"], "files": entries}
    revision = catalog["revised"]
    welcome = f"""# Amerind Nation funding preparation templates

Version {catalog["version"]}, revised {revision}

This pack contains ten blank worksheets in five formats. Open INDEX.html in your browser after extracting the ZIP.

- Use DOCX to edit the worksheet in Word or a compatible editor.
- Use PDF to print or annotate a blank reference.
- Use XLSX to work in a spreadsheet and calculate totals where labeled.
- Use Markdown for plain-text editing.
- Open an HTML worksheet in a browser to fill it out on your device. Use Save My Answers to download a JSON file, then Load Saved Answers to continue with the same version. Keep your saved files in a private location.

Lenders may request their own forms or additional records. The worksheets are optional and free to use.

For help preparing your documents, visit {BASE}/document-preparation-consultation.
"""
    zip_path = OUTPUT / ARCHIVE
    tmp = zip_path.with_suffix(".part")
    with ZipFile(tmp, "w") as archive:
        for entry in entries:
            path = entry["path"]
            add_entry(archive, path, (OUTPUT / path).read_bytes(), revision)
        add_entry(archive, "START_HERE.md", welcome, revision)
        add_entry(archive, "INDEX.html", index_document(templates, entries), revision)
        add_entry(archive, MANIFEST_NAME, json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", revision)
    with ZipFile(tmp) as archive:
        assert archive.testzip() is None
        assert len(archive.namelist()) == len(entries) + 3
        for entry in entries:
            path = entry["path"]
            assert archive.read(path) == (OUTPUT / path).read_bytes(), path
            assert archive.getinfo(path).file_size == entry["bytes"], path
    tmp.replace(zip_path)
    manifest["zip"] = {"filename": ARCHIVE, "bytes": zip_path.stat().st_size}
    write_text(WORKSHEETS / "download-manifest.json", json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(f"Verified {len(entries)} individual downloads and {zip_path.name} ({zip_path.stat().st_size} bytes)")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--html-only", action="store_true")
    args = parser.parse_args()
    catalog = json.loads((WORKSHEETS / "template-schema.json").read_text(encoding="utf-8"))
    templates = catalog["templates"]
    assert len(templates) == 10 and len({template["filename"] for template in templates}) == 10
    for template in templates:
        filename = template["filename"]
        if not re.fullmatch(r"[a-zA-Z0-9_]+", filename):
            raise ValueError(f"Unsafe worksheet filename {filename}")
        write_text(OUTPUT / filename / f"{filename}.html", make_form(template, catalog))
    if not args.html_only:
        package(catalog)


if __name__ == "__main__":
    main()
