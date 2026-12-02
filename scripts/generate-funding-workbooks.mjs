/** Generate the standalone Excel variants from the shared funding template schema. */
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schema = JSON.parse(await readFile(process.argv[2] || join(root, "src/lib/funding/template-schema.json"), "utf8"));
const destination = process.argv[3] || join(root, "public/downloads/funding-templates");
const previewDir = process.env.FUNDING_PREVIEW_DIR;
const require = createRequire(process.env.FUNDING_ARTIFACT_NODE_MODULES
  ? join(process.env.FUNDING_ARTIFACT_NODE_MODULES, ".funding-resolver.cjs") : import.meta.url);
const { SpreadsheetFile, Workbook } = await import(pathToFileURL(require.resolve("@oai/artifact-tool")).href);

const forest = "#21463A";
const ink = "#232D27";
const inputColor = "#F1F7FB";
const muted = "#526258";
const paper = "#EDF2ED";
const border = "#CAD7D0";
const currency = '#,##0.00;[Red](#,##0.00);0.00';
const labels = {
  funding_sources: "Funding sources",
  forecast_context: "Forecast setup",
  profit_and_loss: "Profit and loss",
  cash_flow: "Cash flow",
};
const financialTemplates = new Set(["04", "05", "06", "07", "08"]);
const frequencyFactors = {
  Weekly: 52,
  "Every two weeks": 26,
  "Twice monthly": 24,
  Monthly: 12,
  Quarterly: 4,
  Semiannual: 2,
  Annual: 1,
};

function column(index) {
  let name = "";
  for (let number = index + 1; number > 0; number = Math.floor((number - 1) / 26)) {
    name = String.fromCharCode(65 + (number - 1) % 26) + name;
  }
  return name;
}

function writeRow(sheet, row, values) {
  sheet.getRangeByIndexes(row - 1, 0, 1, values.length).values = [values];
}

function writeWide(sheet, row, lastColumn, text, style = {}) {
  const range = sheet.getRange(`A${row}:${lastColumn}${row}`);
  range.merge();
  sheet.getRange(`A${row}`).values = [[text]];
  Object.assign(range.format, style);
}

function styleInput(range, field) {
  range.format.fill = inputColor;
  range.format.font = { color: "#174B73" };
  range.format.wrapText = true;
  range.format.verticalAlignment = "center";
  const numberFormats = { currency, date: "yyyy-mm-dd", month: "mmm yyyy", percent: "0.00%", number: "0.##" };
  if (numberFormats[field.type]) range.setNumberFormat(numberFormats[field.type]);
  if (field.options && field.options.join(",").length < 220 && field.options.every(value => !value.includes(","))) {
    range.dataValidation = { rule: { type: "list", values: field.options } };
  }
}

function sectionName(section) {
  return (labels[section.id] || section.title).replace(/[\/:?*\[\]\\]/g, "").slice(0, 31);
}

function fieldGuide(field) {
  return [field.help, field.options?.length ? "Choices: " + field.options.join(", ") + "." : ""].filter(Boolean).join(" ");
}

function styleHeading(range) {
  range.format.fill = forest;
  range.format.font = { bold: true, color: "#FFFFFF" };
  range.format.wrapText = true;
  range.format.verticalAlignment = "center";
}

function styleGrid(range) {
  range.format.borders = { preset: "all", style: "thin", color: border };
  range.format.wrapText = true;
  range.format.verticalAlignment = "center";
  range.format.rowHeight = 26;
}

function addOverview(workbook, template, sections, singletonAddress) {
  const sheet = workbook.worksheets.add("Overview");
  sheet.showGridLines = false;
  sheet.getRange("A:A").format.columnWidth = 32;
  sheet.getRange("B:B").format.columnWidth = 45;
  sheet.getRange("C:C").format.columnWidth = 60;
  writeWide(sheet, 1, "C", template.title, { rowHeight: 31, fill: forest, font: { bold: true, size: 19, color: "#FFFFFF" } });
  writeWide(sheet, 2, "C", `Amerind Nation | Version ${schema.version} | Revised ${schema.revised}`,
    { rowHeight: 21, font: { color: muted } });
  writeWide(sheet, 4, "C", template.description, { rowHeight: 27, wrapText: true, font: { color: ink } });
  let row = 6;
  for (const text of [...template.instructions, "Enter your answers in the tinted cells. Leave unknown figures blank and enter zero when the value is zero."]) {
    writeWide(sheet, row++, "C", text, {
      rowHeight: Math.max(25, Math.ceil(text.length / 118) * 16 + 7),
      font: { color: muted }, wrapText: true,
    });
  }
  if (sections.some(section => section.repeatable)) {
    writeWide(sheet, row++, "C", "Use the worksheet tabs below for schedules. Use a new copy if you run out of prepared rows.",
      { rowHeight: 28, wrapText: true, font: { color: muted } });
  }
  row += 1;
  for (const section of sections.filter(section => !section.repeatable)) {
    writeWide(sheet, row++, "C", section.title, { rowHeight: 24, fill: paper, font: { bold: true, color: forest } });
    if (section.description) {
      writeWide(sheet, row++, "C", section.description, { rowHeight: 28, wrapText: true, font: { color: muted } });
    }
    writeRow(sheet, row, ["Field", "Your response", "Guidance"]);
    styleHeading(sheet.getRange(`A${row}:C${row}`));
    row += 1;
    for (const field of section.fields) {
      writeRow(sheet, row, [field.label, null, fieldGuide(field)]);
      styleGrid(sheet.getRange(`A${row}:C${row}`));
      const height = Math.max(field.type === "textarea" ? 62 : 29, Math.ceil(fieldGuide(field).length / 60) * 15 + 9);
      sheet.getRange(`A${row}:C${row}`).format.rowHeight = height;
      styleInput(sheet.getRange(`B${row}`), field);
      singletonAddress.set(field.id, `'Overview'!$B$${row}`);
      row += 1;
    }
    row += 1;
  }
  const calculations = template.calculations || [];
  if (calculations.length) {
    writeWide(sheet, row++, "C", "Calculation reference", { rowHeight: 24, fill: paper, font: { bold: true, color: forest } });
    for (const entry of calculations) {
      const text = `${entry.label}. ${entry.definition}`;
      writeWide(sheet, row++, "C", text, { rowHeight: Math.max(25, Math.ceil(text.length / 115) * 16 + 7), wrapText: true, font: { color: muted } });
    }
  }
  return sheet;
}

function addSchedule(workbook, template, section, singletonAddress) {
  const sheet = workbook.worksheets.add(sectionName(section));
  sheet.showGridLines = false;
  const renderedFields = [...section.fields];
  const hasPeriod = ["profit_and_loss", "cash_flow"].includes(section.id);
  const extra = {
    obligations: ["Annualized periodic payments"],
    profit_and_loss: ["Net profit"],
    cash_flow: ["Net cash movement", "Closing cash"],
  }[section.id] || [];
  const names = [...renderedFields.map(field => field.label), ...extra];
  const lastColumn = column(names.length - 1);
  const firstRow = 7;
  const lastRow = firstRow + (hasPeriod ? 24 : Math.max(financialTemplates.has(template.id) ? 24 : 12, section.defaultRows || 0)) - 1;
  writeWide(sheet, 1, lastColumn, section.title, { rowHeight: 28, fill: forest, font: { bold: true, size: 16, color: "#FFFFFF" } });
  writeWide(sheet, 2, lastColumn, `${template.title} | Version ${schema.version}`,
    { rowHeight: 23, font: { color: muted } });
  writeWide(sheet, 3, lastColumn, section.description || "Use one row for each item.",
    { rowHeight: 30, wrapText: true, font: { color: muted } });
  writeRow(sheet, 5, names);
  const header = sheet.getRange(`A5:${lastColumn}5`);
  styleHeading(header);
  header.format.rowHeight = 29;
  const guidance = [...renderedFields.map(fieldGuide), ...extra.map(() => "Calculated once required inputs are present.")];
  writeRow(sheet, 6, guidance);
  const guide = sheet.getRange(`A6:${lastColumn}6`);
  guide.format.wrapText = true;
  guide.format.verticalAlignment = "center";
  guide.format.rowHeight = Math.max(49, Math.max(...guidance.map(msg => Math.ceil(msg.length / 22))) * 13 + 12);
  guide.format.fill = paper;
  guide.format.font = { color: muted, size: 10 };
  styleGrid(sheet.getRange(`A${firstRow}:${lastColumn}${lastRow}`));
  renderedFields.forEach((field, index) => {
    const col = column(index);
    const width = field.type === "textarea" ? 39 : field.options ? 25 : 23;
    sheet.getRange(`${col}:${col}`).format.columnWidth = width;
    const range = sheet.getRange(`${col}${firstRow}:${col}${lastRow}`);
    if (hasPeriod && index === 0) {
      const start = singletonAddress.get("forecast_start");
      range.formulas = Array.from({ length: 24 }, (_, i) => [`=IF(ISNUMBER(${start}),EDATE(${start},${i}),"")`]);
      range.setNumberFormat("mmm yyyy");
      range.format.fill = paper;
    } else {
      styleInput(range, field);
    }
  });
  extra.forEach((label, index) => {
    const col = column(renderedFields.length + index);
    sheet.getRange(`${col}:${col}`).format.columnWidth = 24;
    const cells = sheet.getRange(`${col}${firstRow}:${col}${lastRow}`);
    cells.format.fill = paper;
    cells.setNumberFormat(currency);
  });
  sheet.freezePanes.freezeRows(6);
  const fieldColumn = fieldId => {
    const index = section.fields.findIndex(field => field.id === fieldId);
    if (index < 0) throw Error(`Unknown field ${fieldId} in ${section.id}`);
    return column(index);
  };
  const valueColumn = label => column(renderedFields.length + extra.indexOf(label));
  return {
    sheet, lastColumn, firstRow, lastRow, fieldColumn, valueColumn,
    qualified: (col, first = firstRow, last = lastRow) => `'${sheet.name.replaceAll("'", "''")}'!$${col}$${first}:$${col}$${last}`,
  };
}

function setScheduleFormula(schedule, label, formula) {
  const { sheet, firstRow, lastRow, valueColumn } = schedule;
  const col = valueColumn(label);
  sheet.getRange(`${col}${firstRow}:${col}${lastRow}`).formulas =
    Array.from({ length: lastRow - firstRow + 1 }, (_, index) => [formula(firstRow + index)]);
}

function addTotals(workbook, totals) {
  const sheet = workbook.worksheets.add("Totals");
  sheet.showGridLines = false;
  sheet.getRange("A:A").format.columnWidth = 38;
  sheet.getRange("B:B").format.columnWidth = 23;
  sheet.getRange("C:C").format.columnWidth = 58;
  writeWide(sheet, 1, "C", "Calculated totals", { rowHeight: 26, fill: forest, font: { bold: true, size: 16, color: "#FFFFFF" } });
  writeRow(sheet, 3, ["Result", "Amount", "Basis"]);
  styleHeading(sheet.getRange("A3:C3"));
  sheet.getRange(`A4:C${3 + totals.length}`).values = totals.map(([label, , description]) => [label, null, description]);
  sheet.getRange(`B4:B${3 + totals.length}`).formulas = totals.map(([, formula]) => [formula]);
  styleGrid(sheet.getRange(`A4:C${3 + totals.length}`));
  sheet.getRange(`A4:C${3 + totals.length}`).format.rowHeight = 37;
  sheet.getRange(`B4:B${3 + totals.length}`).format.fill = paper;
  sheet.getRange(`B4:B${3 + totals.length}`).setNumberFormat(currency);
}

function nonmissingSum(range) {
  return `IF(COUNT(${range})=0,"",SUM(${range}))`;
}

function calculates(template, workbook, schedules, singletonAddress) {
  const get = id => {
    const view = schedules.get(id);
    if (!view) throw Error(`Missing financial schedule ${id}`);
    return view;
  };
  const fieldRange = (id, field) => {
    const schedule = get(id);
    return schedule.qualified(schedule.fieldColumn(field));
  };
  const completeTotal = (names, values) =>
    `IF(SUMPRODUCT(--(${names}<>""),--(ISNUMBER(${values})=FALSE))>0,"",${nonmissingSum(values)})`;
  if (template.id === "04") {
    const uses = fieldRange("uses", "use_amount");
    const sources = fieldRange("funding_sources", "source_amount");
    const statuses = fieldRange("funding_sources", "source_status");
    const useNames = fieldRange("uses", "use_item");
    const sourceNames = fieldRange("funding_sources", "source_name");
    const byStatus = status => `SUMIF(${statuses},"${status}",${sources})`;
    const completeSources = `AND(COUNT(${sources})<>0,SUMPRODUCT(--(${sourceNames}<>""),--(${statuses}=""))=0)`;
    const pair = (label, status) => [
      label, `=IF(AND(${completeSources},SUMPRODUCT(--(${statuses}="${status}"),--(ISNUMBER(${sources})=FALSE))=0),${byStatus(status)},"")`,
      `Amounts entered as ${status.toLowerCase()}.`,
    ];
    addTotals(workbook, [
      ["Total uses", `=${completeTotal(useNames, uses)}`, "Sum of project costs once identified uses have amounts."],
      pair("Proposed sources", "Proposed"),
      pair("Requested sources", "Requested"),
      pair("Conditional sources", "Conditional"),
      pair("Committed sources", "Committed"),
      pair("Received sources", "Received"),
      ["Committed or received", '=IF(COUNT(B8:B9)=2,SUM(B8:B9),"")', "Committed and received funding together."],
      ["Funding gap", '=IF(COUNT(B4,B10)=2,MAX(0,B4-B10),"")', "Positive difference between entered uses and committed or received funding."],
    ]);
  } else if (template.id === "05") {
    const view = get("obligations");
    const amount = view.fieldColumn("payment");
    const frequency = view.fieldColumn("frequency");
    setScheduleFormula(view, "Annualized periodic payments", row => {
      const matches = Object.entries(frequencyFactors).reduceRight((fallback, [status, factor]) =>
        `IF(${frequency}${row}="${status}",${amount}${row}*${factor},${fallback})`, '""');
      return `=IF(ISNUMBER(${amount}${row}),${matches},"")`;
    });
    const payments = view.qualified(view.valueColumn("Annualized periodic payments"));
    const balance = fieldRange("obligations", "balance");
    const obligationNames = fieldRange("obligations", "obligation_name");
    const noDebt = singletonAddress.get("debt_status");
    const balanceTotal = completeTotal(obligationNames, balance);
    addTotals(workbook, [
      ["Outstanding balance", `=IF(AND(${noDebt}="No debt confirmed",COUNTA(${obligationNames})=0,COUNT(${balance})=0),0,${balanceTotal})`,
        "Entered outstanding principal. Confirmed no debt displays zero."],
      ["Annualized periodic payments", `=${nonmissingSum(payments)}`, "Entered amounts with known periodic frequency. One-time or unknown payments are listed in the schedule."],
    ]);
  } else if (template.id === "06") {
    const values = fieldRange("assets", "estimated_value");
    const liens = fieldRange("assets", "secured_balance");
    addTotals(workbook, [
      ["Total stated asset value", `=${nonmissingSum(values)}`, "Entered asset values. See the schedule for valuation dates and basis."],
      ["Total stated secured balances", `=${nonmissingSum(liens)}`, "Entered balances of debts or liens against listed assets."],
    ]);
  } else if (template.id === "07") {
    const profit = get("profit_and_loss");
    const cash = get("cash_flow");
    const first = profit.fieldColumn("earned_revenue");
    const last = profit.fieldColumn("income_tax_expense");
    setScheduleFormula(profit, "Net profit", row => {
      const expenses = `${profit.fieldColumn("cost_of_sales")}${row}:${last}${row}`;
      return `=IF(COUNT(${first}${row}:${last}${row})=6,${first}${row}-SUM(${expenses}),"")`;
    });
    const col = name => cash.fieldColumn(name);
    const positive = ["cash_receipts", "loan_proceeds", "equity_contributions"];
    const negative = ["cash_operating_payments", "capital_spending", "principal_payments", "interest_paid", "cash_taxes_paid", "owner_distributions"];
    const firstCash = col("cash_receipts");
    const lastCash = col("owner_distributions");
    setScheduleFormula(cash, "Net cash movement", row => {
      const sum = fields => `SUM(${fields.map(name => col(name) + row).join(",")})`;
      return `=IF(COUNT(${firstCash}${row}:${lastCash}${row})=9,${sum(positive)}-${sum(negative)},"")`;
    });
    const opening = singletonAddress.get("opening_cash");
    const net = cash.valueColumn("Net cash movement");
    setScheduleFormula(cash, "Closing cash", row => {
      const movements = `$${net}$${cash.firstRow}:${net}${row}`;
      return `=IF(AND(ISNUMBER(${opening}),COUNT(${movements})=${row - cash.firstRow + 1}),${opening}+SUM(${movements}),"")`;
    });
  } else if (template.id === "08") {
    const assets = fieldRange("personal_assets", "personal_asset_value");
    const debts = fieldRange("personal_liabilities", "personal_liability_balance");
    const assetNames = fieldRange("personal_assets", "personal_asset");
    const debtNames = fieldRange("personal_liabilities", "personal_liability");
    const annualIncome = singletonAddress.get("annual_income");
    const annualExpenses = singletonAddress.get("annual_expenses");
    addTotals(workbook, [
      ["Total personal assets", `=${completeTotal(assetNames, assets)}`, "Entered values of identified personal assets."],
      ["Total personal liabilities", `=${completeTotal(debtNames, debts)}`, "Entered balances of identified personal liabilities."],
      ["Personal net worth", '=IF(COUNT(B4:B5)=2,B4-B5,"")', "Entered assets less liabilities. Contingent obligations are listed separately."],
      ["Annual surplus or shortfall", `=IF(AND(ISNUMBER(${annualIncome}),ISNUMBER(${annualExpenses})),${annualIncome}-${annualExpenses},"")`,
        "Annual personal income less annual personal expenses as entered."],
    ]);
  }
}

const staging = await mkdtemp(join(tmpdir(), "an-funding-workbooks-"));
try {
  for (const template of schema.templates) {
    const book = Workbook.create();
    const sourceAddresses = new Map();
    const overview = addOverview(book, template, template.sections, sourceAddresses);
    const sections = template.sections.filter(section => section.repeatable);
    const schedules = new Map(sections.map(section => [section.id, addSchedule(book, template, section, sourceAddresses)]));
    calculates(template, book, schedules, sourceAddresses);
    book.recalculate();
    if (previewDir) {
      await mkdir(previewDir, { recursive: true });
      const ranges = [[overview.name, "A1:C18"], ...Array.from(schedules.values(), view => [view.sheet.name, `A1:${view.lastColumn}11`])];
      if (["04", "05", "06", "08"].includes(template.id)) ranges.push(["Totals", "A1:C11"]);
      for (const [sheetName, range] of ranges) {
        const preview = await book.render({ sheetName, range, scale: 1, format: "png" });
        await writeFile(join(previewDir, `${template.id}-${sheetName.replaceAll(" ", "-")}.png`), new Uint8Array(await preview.arrayBuffer()));
      }
    }
    const workbook = await SpreadsheetFile.exportXlsx(book);
    const filename = template.filename + ".xlsx";
    const staged = join(staging, filename);
    await workbook.save(staged);
    const directory = join(destination, template.filename);
    await mkdir(directory, { recursive: true });
    await copyFile(staged, join(directory, filename));
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
