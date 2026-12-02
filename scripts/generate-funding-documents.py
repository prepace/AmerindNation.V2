"""Generate the editable .docx, print PDF, and plain-text variants of the funding templates."""
import argparse
from html import escape
import json
import math
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import LongTable, Paragraph, SimpleDocTemplate, Spacer, TableStyle

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = ROOT / "src/lib/funding/template-schema.json"
DESTINATION = ROOT / "public/downloads/funding-templates"
FOREST = "21463A"
INK = "232D27"
MUTED = "526258"
BORDER = "AEBAB0"
PAPER = "EDF2ED"
WIDTH = 510


def field_note(field):
    help_text = field.get("help", "")
    options = field.get("options", [])
    return " ".join(filter(None, [help_text, "Choices: " + ", ".join(options) + "." if options else ""]))


def row_count(section):
    return max(1, section.get("defaultRows", 2))


def printable_groups(section):
    """Keep printable input columns wide enough to write in."""
    fields = section["fields"]
    leading = fields[0] if fields[0]["id"] in {"pl_month", "cash_month"} else None
    fields = fields[1:] if leading else fields
    count = math.ceil(len(fields) / 4)
    width = math.ceil(len(fields) / count)
    for offset in range(0, len(fields), width):
        group = fields[offset : offset + width]
        yield [None, leading, *group] if leading else [None, *group]


def headings(group):
    return [field["label"] if field else "Row" for field in group]


def row_values(group, index):
    return ["" if field else str(index + 1) for field in group]


def metadata(schema):
    return f"Amerind Nation | Version {schema['version']} | Revised {schema['revised']}"


def note(template):
    return (
        "Calculate totals by hand in this copy. Use the Excel version for automatic calculations."
        if template.get("calculations")
        else ""
    )


def add_docx_shading(cell, fill):
    shade = OxmlElement("w:shd")
    shade.set(qn("w:fill"), fill)
    cell._tc.get_or_add_tcPr().append(shade)


def add_docx_table(document, headers, rows, first_col_width=1.75, min_height=25):
    table = document.add_table(rows=1, cols=len(headers), style="Table Grid")
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    remaining = (WIDTH / 72 - first_col_width) / (len(headers) - 1)
    widths = [first_col_width] + [remaining] * (len(headers) - 1)
    for column, width in zip(table.columns, widths):
        column.width = Inches(width)
    head_row = table.rows[0]
    head_row._tr.get_or_add_trPr().append(OxmlElement("w:tblHeader"))
    for index, (cell, value) in enumerate(zip(head_row.cells, headers)):
        cell.width = Inches(widths[index])
        cell.text = value
        add_docx_shading(cell, PAPER)
        for run in cell.paragraphs[0].runs:
            run.bold = True
            run.font.color.rgb = RGBColor.from_string(FOREST)
    for index, values in enumerate(rows):
        row = table.add_row()
        row.height = Pt(min_height[index] if isinstance(min_height, list) else min_height)
        row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        for index, (cell, value) in enumerate(zip(row.cells, values)):
            cell.width = Inches(widths[index])
            cell.text = value
            cell.paragraphs[0].paragraph_format.space_after = Pt(4)
    document.add_paragraph().paragraph_format.space_after = Pt(0)
    return table


def write_docx(template, schema, path):
    document = Document()
    document.core_properties.title = template["title"]
    document.core_properties.author = "Amerind Nation"
    page = document.sections[0]
    page.page_width, page.page_height = Inches(8.5), Inches(11)
    page.left_margin = page.right_margin = Inches((8.5 - WIDTH / 72) / 2)
    page.top_margin, page.bottom_margin = Inches(0.65), Inches(0.65)

    normal = document.styles["Normal"]
    normal.font.name = "Arial"
    normal.font.size = Pt(10)
    normal.font.color.rgb = RGBColor.from_string(INK)
    normal.paragraph_format.space_after = Pt(5)
    for name, size in [("Title", 25), ("Heading 1", 16), ("Heading 2", 12)]:
        style = document.styles[name]
        style.font.name = "Georgia"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string("000000" if name == "Title" else FOREST)
        style.paragraph_format.space_after = Pt(6)
        style.paragraph_format.keep_with_next = True

    footer = page.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    footer.style = "Caption"
    footer.add_run("Amerind Nation  |  ")
    page_num = OxmlElement("w:fldSimple")
    page_num.set(qn("w:instr"), "PAGE")
    footer._p.append(page_num)

    document.add_heading(template["title"], 0)
    document.add_paragraph(metadata(schema), "Subtitle")
    for line in [template["description"], *template["instructions"], note(template)]:
        if line:
            document.add_paragraph(line)

    for section in template["sections"]:
        document.add_heading(section["title"], 1)
        if section.get("description"):
            document.add_paragraph(section["description"])
        if section["repeatable"]:
            for field in section["fields"]:
                instruction = field_note(field)
                if instruction:
                    p = document.add_paragraph()
                    p.add_run(field["label"] + ". ").bold = True
                    p.add_run(instruction)
            for group in printable_groups(section):
                count = row_count(section)
                add_docx_table(document, headings(group), [row_values(group, i) for i in range(count)],
                               first_col_width=0.72, min_height=25)
        else:
            fields = section["fields"]
            add_docx_table(
                document, ["Field", "Response"],
                [["\n".join(filter(None, [field["label"], field_note(field)])), ""] for field in fields],
                first_col_width=2.65, min_height=[62 if field["type"] == "textarea" else 34 for field in fields],
            )
    if template.get("calculations"):
        document.add_heading("Calculation reference", 1)
        for calc in template["calculations"]:
            p = document.add_paragraph()
            p.add_run(calc["label"] + ". ").bold = True
            p.add_run(calc["definition"])
    document.save(path)


def register_pdf_fonts():
    fonts = ROOT / "public/fonts"
    for name, filename in [
        ("PublicSans", "public-sans-400.ttf"),
        ("PublicSansBold", "public-sans-600.ttf"),
        ("SourceSerif", "source-serif-4-400.ttf"),
    ]:
        pdfmetrics.registerFont(TTFont(name, str(fonts / filename)))
    pdfmetrics.registerFontFamily("PublicSans", normal="PublicSans", bold="PublicSansBold")


STYLES = {
    "title": ParagraphStyle("title", fontName="SourceSerif", fontSize=25, leading=29,
                            textColor=HexColor("#" + FOREST), spaceAfter=6, keepWithNext=True),
    "meta": ParagraphStyle("meta", fontName="PublicSansBold", fontSize=8.5, leading=12,
                           textColor=HexColor("#" + MUTED), spaceAfter=14),
    "h1": ParagraphStyle("h1", fontName="SourceSerif", fontSize=15.5, leading=19,
                         textColor=HexColor("#" + FOREST), spaceBefore=12, spaceAfter=6, keepWithNext=True),
    "body": ParagraphStyle("body", fontName="PublicSans", fontSize=9.8, leading=14.5,
                           textColor=HexColor("#" + INK), spaceAfter=6),
    "table": ParagraphStyle("table", fontName="PublicSans", fontSize=9, leading=12,
                            textColor=HexColor("#" + INK), alignment=TA_LEFT),
    "header": ParagraphStyle("header", fontName="PublicSansBold", fontSize=9, leading=12,
                             textColor=HexColor("#" + FOREST), alignment=TA_LEFT),
}


def paragraph(text, style="body"):
    return Paragraph(escape(text).replace("\n", "<br/>"), STYLES[style])


def labeled_paragraph(label, value, style="body"):
    return Paragraph(f"<b>{escape(label)}.</b> {escape(value)}", STYLES[style])


def pdf_table(headers, rows, first_col_width, column_min_height):
    values = [[paragraph(value, "header") for value in headers]]
    values.extend([[paragraph(value, "table") if value else "" for value in row] for row in rows])
    widths = [first_col_width] + [(WIDTH - first_col_width) / (len(headers) - 1)] * (len(headers) - 1)
    row_heights = column_min_height if isinstance(column_min_height, list) else [column_min_height] * len(rows)
    t = LongTable(values, colWidths=widths, minRowHeights=[24] + row_heights,
                  repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#" + PAPER)),
        ("BACKGROUND", (0, 1), (-1, -1), white),
        ("GRID", (0, 0), (-1, -1), 0.45, HexColor("#" + BORDER)),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ]))
    return t


def write_pdf(template, schema, path):
    page_margin = (letter[0] - WIDTH) / 2
    document = SimpleDocTemplate(
        str(path), pagesize=letter, leftMargin=page_margin - 6, rightMargin=page_margin - 6,
        topMargin=42, bottomMargin=47, title=template["title"], author="Amerind Nation",
    )
    content = [paragraph(template["title"], "title"), paragraph(metadata(schema), "meta")]
    content.extend(paragraph(p) for p in [template["description"], *template["instructions"], note(template)] if p)
    for section in template["sections"]:
        content.append(paragraph(section["title"], "h1"))
        if section.get("description"):
            content.append(paragraph(section["description"]))
        if section["repeatable"]:
            for field in section["fields"]:
                if field_note(field):
                    content.append(labeled_paragraph(field["label"], field_note(field)))
            for group in printable_groups(section):
                rows = [row_values(group, index) for index in range(row_count(section))]
                content.append(pdf_table(headings(group), rows, 54, 25))
                content.append(Spacer(1, 8))
        else:
            fields = section["fields"]
            content.append(pdf_table(
                ["Field", "Response"],
                [["\n".join(filter(None, [field["label"], field_note(field)])), ""] for field in fields],
                186, [56 if field["type"] == "textarea" else 32 for field in fields],
            ))
    if template.get("calculations"):
        content.append(paragraph("Calculation reference", "h1"))
        content.extend(labeled_paragraph(x["label"], x["definition"]) for x in template["calculations"])

    def footer(canvas, doc):
        canvas.saveState()
        canvas.setStrokeColor(HexColor("#" + BORDER))
        canvas.line(page_margin, 36, letter[0] - page_margin, 36)
        canvas.setFillColor(HexColor("#" + MUTED))
        canvas.setFont("PublicSans", 8)
        canvas.drawString(page_margin, 22, f"Amerind Nation | {template['title']}")
        canvas.drawRightString(letter[0] - page_margin, 22, f"Page {doc.page}")
        canvas.restoreState()

    document.build(content, onFirstPage=footer, onLaterPages=footer)


def md_cell(text):
    return text.replace("|", "\\|").replace("\n", " ")


def md_table(headers, rows):
    return [
        "| " + " | ".join(md_cell(h) for h in headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
        *["| " + " | ".join(md_cell(v) for v in row) + " |" for row in rows],
    ]


def write_md(template, schema, path):
    lines = [f"# {template['title']}", "", metadata(schema), "", template["description"], ""]
    lines.extend("- " + line for line in template["instructions"])
    if note(template):
        lines.extend(["", note(template)])
    for section in template["sections"]:
        lines.extend(["", "## " + section["title"], ""])
        if section.get("description"):
            lines.extend([section["description"], ""])
        if section["repeatable"]:
            for field in section["fields"]:
                if field_note(field):
                    lines.append(f"- **{field['label']}**. {field_note(field)}")
            lines.append("")
            fields = section["fields"]
            lines.extend(md_table(
                ["Row", *[field["label"] for field in fields]],
                [[str(i + 1), *[""] * len(fields)] for i in range(row_count(section))],
            ))
        else:
            for field in section["fields"]:
                lines.extend([f"**{field['label']}**", ""])
                if field_note(field):
                    lines.extend([field_note(field), ""])
                lines.extend(["[Enter response]", ""])
    if template.get("calculations"):
        lines.extend(["", "## Calculation reference", ""])
        lines.extend(f"- **{x['label']}**. {x['definition']}" for x in template["calculations"])
    path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--schema", type=Path, default=SCHEMA)
    cli.add_argument("--dest", type=Path, default=DESTINATION)
    options = cli.parse_args()
    schema = json.loads(options.schema.read_text(encoding="utf-8"))
    register_pdf_fonts()
    for template in schema["templates"]:
        name = template["filename"]
        destination = options.dest / name
        destination.mkdir(parents=True, exist_ok=True)
        for extension, generate in [("docx", write_docx), ("pdf", write_pdf), ("md", write_md)]:
            generate(template, schema, destination / f"{name}.{extension}")


if __name__ == "__main__":
    main()
