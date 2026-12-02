// Page geometry, font embedding, and text wrapping shared by the planning documents.
export async function createDocumentLayout({ fontBytes, banner, sectionTitle, footer }) {
  const [{ PDFDocument, rgb }, fontkit] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit")]);
  const loadFont = async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error("The document fonts could not load. Please try again.");
    return new Uint8Array(await response.arrayBuffer());
  };
  const fonts = fontBytes ?? await Promise.all([loadFont("/fonts/public-sans-400.ttf"), loadFont("/fonts/public-sans-600.ttf"), loadFont("/fonts/source-serif-4-400.ttf")]);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit.default ?? fontkit);
  const [regular, bold, serif] = await Promise.all(fonts.map((font) => doc.embedFont(font, { subset: true })));
  const green = rgb(.114, .29, .259), ink = rgb(.118, .114, .098), gray = rgb(.32, .34, .30);
  const paper = rgb(.984, .98, .965), stone = rgb(.933, .918, .878);
  let page, y;
  function newPage(label) {
    page = doc.addPage([612, 792]);
    page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: paper });
    page.drawRectangle({ x: 0, y: 734, width: 612, height: 58, color: green });
    page.drawText(banner, { x: 48, y: 756, size: 11, font: bold, color: paper });
    page.drawText(label, { x: 48, y: 704, size: 9, font: bold, color: green });
    y = 670;
  }
  function lines(text, font, size, width) {
    const result = [];
    for (const paragraph of String(text).replaceAll("\r", "").split("\n")) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        // Break long unspaced names, addresses, and references without clipping.
        for (const piece of splitWord(word, font, size, width)) {
          const next = line ? `${line} ${piece}` : piece;
          if (font.widthOfTextAtSize(next, size) > width && line) { result.push(line); line = piece; } else line = next;
        }
      }
      result.push(line);
    }
    return result;
  }
  function splitWord(word, font, size, width) {
    const result = []; let part = "";
    for (const char of word) {
      if (font.widthOfTextAtSize(part + char, size) > width && part) { result.push(part); part = char; } else part += char;
    }
    if (part) result.push(part);
    return result;
  }
  function text(value, { size = 10, font = regular, color = ink, width = 516, gap = 10, x = 48 } = {}) {
    const leading = size * 1.5;
    for (const line of lines(value, font, size, width)) {
      if (y < 76) newPage(`${sectionTitle} / CONTINUED`);
      page.drawText(line, { x, y, size, font, color }); y -= leading;
    }
    y -= gap;
  }
  function heading(title) {
    if (y < 125) newPage(`${sectionTitle} / CONTINUED`);
    text(title, { font: serif, size: 18, color: green, gap: 8 });
  }
  function feeRow(left, right, { strong = false } = {}) {
    if (y < 100) newPage(`${sectionTitle} / FEES CONTINUED`);
    page.drawLine({ start: { x: 48, y: y + 10 }, end: { x: 564, y: y + 10 }, thickness: .5, color: stone });
    page.drawText(left, { x: 48, y: y - 7, size: 10, font: strong ? bold : regular, color: ink });
    page.drawText(right, { x: 564 - bold.widthOfTextAtSize(right, 11), y: y - 7, size: 11, font: bold, color: green });
    y -= 34;
  }
  function space(points) { y -= points; }
  async function save(reference) {
    doc.getPages().forEach((sheet, index, all) => {
      sheet.drawLine({ start: { x: 48, y: 58 }, end: { x: 564, y: 58 }, thickness: .5, color: stone });
      sheet.drawText(footer, { x: 48, y: 45, size: 7, font: regular, color: gray });
      sheet.drawText(reference, { x: 48, y: 30, size: 8, font: regular, color: gray });
      const counter = `${index + 1} / ${all.length}`;
      sheet.drawText(counter, { x: 564 - regular.widthOfTextAtSize(counter, 8), y: 30, size: 8, font: regular, color: gray });
    });
    return doc.save();
  }
  return { doc, newPage, text, heading, feeRow, space, save, serif, green, gray };
}
