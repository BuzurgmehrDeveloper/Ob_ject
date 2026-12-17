const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC"
});

const elements = {
  dataError: document.querySelector("#data-error"),
  toast: document.querySelector("#toast"),
  period: document.querySelector("#period-label"),
  heroSummary: document.querySelector("#hero-summary"),
  heroReceivedRing: document.querySelector("#hero-received-ring"),
  heroReceivedShare: document.querySelector("#hero-received-share"),
  heroSummaryStatus: document.querySelector("#hero-summary-status"),
  kpiMeters: {
    supplied: document.querySelector("#kpi-supplied-meter"),
    water: document.querySelector("#kpi-water-meter"),
    energy: document.querySelector("#kpi-energy-meter"),
    treated: document.querySelector("#kpi-treated-meter"),
    anomalies: document.querySelector("#kpi-anomaly-meter")
  },
  periodButtons: [...document.querySelectorAll("[data-period]")],
  periodFrom: document.querySelector("#period-from"),
  periodTo: document.querySelector("#period-to"),
  periodError: document.querySelector("#period-error"),
  comparison: document.querySelector("#comparison-grid"),
  presentationToggle: document.querySelector("#presentation-toggle"),
  tableBody: document.querySelector("#data-table-body"),
  tableFoot: document.querySelector("#data-table-foot"),
  tableRowCount: document.querySelector("#table-row-count"),
  dayFilter: document.querySelector("#day-filter"),
  form: document.querySelector("#day-form"),
  formHeading: document.querySelector("#day-form-heading"),
  saveDayButton: document.querySelector("#save-day-button"),
  saveDayLabel: document.querySelector("#save-day-label"),
  cancelEditButton: document.querySelector("#cancel-edit-button"),
  resetButton: document.querySelector("#reset-button"),
  importButton: document.querySelector("#import-button"),
  importFiles: document.querySelector("#import-files"),
  exportButton: document.querySelector("#export-button"),
  printButton: document.querySelector("#print-button"),
  thresholds: {
    water: document.querySelector("#threshold-water"),
    energy: document.querySelector("#threshold-energy"),
    wastewater: document.querySelector("#threshold-wastewater")
  },
  insights: document.querySelector("#insight-list"),
  checks: document.querySelector("#check-list"),
  analystNote: document.querySelector("#analyst-note"),
  analystNoteStatus: document.querySelector("#analyst-note-status"),
  reportRecipient: document.querySelector("#report-recipient"),
  reportForm: document.querySelector("#report-form"),
  reportPhotoInput: document.querySelector("#report-photo-input"),
  reportChoosePhotos: document.querySelector("#report-choose-photos"),
  reportStartCamera: document.querySelector("#report-start-camera"),
  reportCapturePhoto: document.querySelector("#report-capture-photo"),
  reportStopCamera: document.querySelector("#report-stop-camera"),
  reportCamera: document.querySelector("#report-camera"),
  reportPhotoStatus: document.querySelector("#report-photo-status"),
  reportPhotoPreview: document.querySelector("#report-photo-preview")
};

const charts = {};
let records = [];
let toastTimer;
let highlightTimer;
let highlightedDate = null;
let editingDate = null;
let thresholds = { water: 10, energy: 0.55, wastewater: 5 };
let periodMode = "all";
let reportPhotos = [];
let cameraStream = null;
let reportPhotoSequence = 0;
const recordsStorageKey = "water-monitoring-records-v1";
const storedFields = [
  "supplied_m3",
  "accounted_m3",
  "electricity_kwh",
  "incoming_m3",
  "treated_m3"
];
const demoRows = [
  { record_date: "2026-11-01", supplied_m3: 1040, accounted_m3: 977.6, electricity_kwh: 457.6, incoming_m3: 945, treated_m3: 935.55 },
  { record_date: "2026-11-02", supplied_m3: 1085, accounted_m3: 1019.9, electricity_kwh: 477.4, incoming_m3: 980, treated_m3: 970.2 },
  { record_date: "2026-11-03", supplied_m3: 1015, accounted_m3: 948.01, electricity_kwh: 436.45, incoming_m3: 920, treated_m3: 910.8 },
  { record_date: "2026-11-04", supplied_m3: 1120, accounted_m3: 1052.8, electricity_kwh: 504, incoming_m3: 1010, treated_m3: 999.9 },
  { record_date: "2026-11-05", supplied_m3: 1060, accounted_m3: 996.4, electricity_kwh: 466.4, incoming_m3: 960, treated_m3: 950.4 },
  { record_date: "2026-11-06", supplied_m3: 1100, accounted_m3: 1012, electricity_kwh: 484, incoming_m3: 995, treated_m3: 985.05 },
  { record_date: "2026-11-07", supplied_m3: 1120, accounted_m3: 970, electricity_kwh: 470.4, incoming_m3: 1020, treated_m3: 1009.8 },
  { record_date: "2026-11-08", supplied_m3: 1035, accounted_m3: 962.55, electricity_kwh: 445.05, incoming_m3: 935, treated_m3: 925.65 },
  { record_date: "2026-11-09", supplied_m3: 1095, accounted_m3: 1029.3, electricity_kwh: 481.8, incoming_m3: 1005, treated_m3: 994.95 },
  { record_date: "2026-11-10", supplied_m3: 1005, accounted_m3: 934.65, electricity_kwh: 432.15, incoming_m3: 910, treated_m3: 900.9 },
  { record_date: "2026-11-11", supplied_m3: 1140, accounted_m3: 1071.6, electricity_kwh: 501.6, incoming_m3: 1035, treated_m3: 1024.65 },
  { record_date: "2026-11-12", supplied_m3: 1075, accounted_m3: 1005.13, electricity_kwh: 473, incoming_m3: 970, treated_m3: 960.3 },
  { record_date: "2026-11-13", supplied_m3: 1080, accounted_m3: 1015.2, electricity_kwh: 734.4, incoming_m3: 990, treated_m3: 980.1 },
  { record_date: "2026-11-14", supplied_m3: 1110, accounted_m3: 1043.4, electricity_kwh: 488.4, incoming_m3: 1025, treated_m3: 1014.75 },
  { record_date: "2026-11-15", supplied_m3: 1025, accounted_m3: 953.25, electricity_kwh: 451, incoming_m3: 925, treated_m3: 915.75 },
  { record_date: "2026-11-16", supplied_m3: 1055, accounted_m3: 992, electricity_kwh: 464.2, incoming_m3: 955, treated_m3: 945.45 },
  { record_date: "2026-11-17", supplied_m3: 1130, accounted_m3: 1062.2, electricity_kwh: 497.2, incoming_m3: 1040, treated_m3: 1029.6 },
  { record_date: "2026-11-18", supplied_m3: 1090, accounted_m3: 1024.6, electricity_kwh: 479.6, incoming_m3: 1000, treated_m3: 990 },
  { record_date: "2026-11-19", supplied_m3: 1010, accounted_m3: 939.3, electricity_kwh: 444.4, incoming_m3: 915, treated_m3: 905.85 },
  { record_date: "2026-11-20", supplied_m3: 1065, accounted_m3: 1001.1, electricity_kwh: 468.6, incoming_m3: 965, treated_m3: 955.35 },
  { record_date: "2026-11-21", supplied_m3: 1150, accounted_m3: 1081, electricity_kwh: 506, incoming_m3: 1040, treated_m3: 940 },
  { record_date: "2026-11-22", supplied_m3: 1030, accounted_m3: 957.9, electricity_kwh: 453.2, incoming_m3: 930, treated_m3: 920.7 },
  { record_date: "2026-11-23", supplied_m3: 1105, accounted_m3: 1038.7, electricity_kwh: 486.2, incoming_m3: 1015, treated_m3: 1004.85 },
  { record_date: "2026-11-24", supplied_m3: 1045, accounted_m3: 982.3, electricity_kwh: 460, incoming_m3: 950, treated_m3: 940.5 },
  { record_date: "2026-11-25", supplied_m3: 1125, accounted_m3: 1057.5, electricity_kwh: 495, incoming_m3: 1030, treated_m3: 1019.7 },
  { record_date: "2026-11-26", supplied_m3: 1000, accounted_m3: 930, electricity_kwh: 430, incoming_m3: 905, treated_m3: 895.95 },
  { record_date: "2026-11-27", supplied_m3: 1100, accounted_m3: 950, electricity_kwh: 484, incoming_m3: 1000, treated_m3: 990 },
  { record_date: "2026-11-28", supplied_m3: 1070, accounted_m3: 1005.8, electricity_kwh: 470.8, incoming_m3: 985, treated_m3: 975.15 },
  { record_date: "2026-11-29", supplied_m3: 1020, accounted_m3: 948.6, electricity_kwh: 438.6, incoming_m3: 925, treated_m3: 915.75 },
  { record_date: "2026-11-30", supplied_m3: 1145, accounted_m3: 1078.3, electricity_kwh: 503.8, incoming_m3: 1045, treated_m3: 1034.55 }
];
const importFields = [
  "supplied_m3",
  "accounted_m3",
  "electricity_kwh",
  "incoming_m3",
  "treated_m3"
];

function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function format(value, digits = 2) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: digits
  }).format(number(value));
}

function formatDate(value) {
  const normalized = String(value).slice(0, 10);
  const date = new Date(`${normalized}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? normalized : dateFormat.format(date);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function normalizeHeader(value) {
  return String(value).replace(/^\uFEFF/, "").toLocaleLowerCase("ru-RU").replace(/[^\p{L}\p{N}]+/gu, "");
}

const importHeaderAliases = new Map([
  ["recorddate", "record_date"],
  ["date", "record_date"],
  ["дата", "record_date"],
  ["датанаблюдения", "record_date"],
  ["suppliedm3", "supplied_m3"],
  ["supplied", "supplied_m3"],
  ["подано", "supplied_m3"],
  ["подановоды", "supplied_m3"],
  ["подановодым³", "supplied_m3"],
  ["поданом³", "supplied_m3"],
  ["подачаводы", "supplied_m3"],
  ["accountedm3", "accounted_m3"],
  ["accounted", "accounted_m3"],
  ["учтено", "accounted_m3"],
  ["учтеноводы", "accounted_m3"],
  ["учтеноупотребителей", "accounted_m3"],
  ["учтеноупотребителейм³", "accounted_m3"],
  ["учтеном³", "accounted_m3"],
  ["electricitykwh", "electricity_kwh"],
  ["electricity", "electricity_kwh"],
  ["электроэнергия", "electricity_kwh"],
  ["электроэнергияквтч", "electricity_kwh"],
  ["расходэлектроэнергии", "electricity_kwh"],
  ["incomingm3", "incoming_m3"],
  ["incoming", "incoming_m3"],
  ["поступило", "incoming_m3"],
  ["поступилостоков", "incoming_m3"],
  ["поступилостоковм³", "incoming_m3"],
  ["поступилом³", "incoming_m3"],
  ["стокипоступили", "incoming_m3"],
  ["treatedm3", "treated_m3"],
  ["treated", "treated_m3"],
  ["обработано", "treated_m3"],
  ["обработаностоков", "treated_m3"],
  ["обработаностоковм³", "treated_m3"],
  ["обработаном³", "treated_m3"],
  ["стокиобработаны", "treated_m3"]
]);

function parseCsv(text) {
  const candidates = [",", ";", "\t"].map((delimiter) => {
    const rows = [];
    let row = [];
    let value = "";
    let quoted = false;

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      if (character === '"') {
        if (quoted && text[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === delimiter && !quoted) {
        row.push(value);
        value = "";
      } else if ((character === "\n" || character === "\r") && !quoted) {
        if (character === "\r" && text[index + 1] === "\n") index += 1;
        row.push(value);
        if (row.some((cell) => cell.trim() !== "")) rows.push(row);
        row = [];
        value = "";
      } else {
        value += character;
      }
    }

    if (quoted) throw new Error("CSV содержит незакрытое поле в кавычках.");
    row.push(value);
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);

    const score = rows[0]?.reduce(
      (total, header) => total + Number(importHeaderAliases.has(normalizeHeader(header))),
      0
    ) ?? 0;
    return { rows, score };
  });
  candidates.sort((left, right) => right.score - left.score || (right.rows[0]?.length ?? 0) - (left.rows[0]?.length ?? 0));
  const best = candidates[0];
  if (!best.rows.length || best.score === 0) {
    throw new Error("Не удалось распознать заголовки CSV. Проверьте названия колонок и разделитель.");
  }
  const headers = best.rows[0].map((header) => importHeaderAliases.get(normalizeHeader(header)));
  return best.rows.slice(1).map((cells) => Object.fromEntries(
    headers.flatMap((field, index) => field ? [[field, cells[index] ?? ""]] : [])
  ));
}

function normalizeImportDate(value, label) {
  const raw = String(value ?? "").trim();
  let normalized = raw;
  const localized = raw.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  if (localized) {
    normalized = `${localized[3]}-${localized[2].padStart(2, "0")}-${localized[1].padStart(2, "0")}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    throw new Error(`${label}: некорректная дата «${raw}». Используйте YYYY-MM-DD или DD.MM.YYYY.`);
  }
  const date = new Date(`${normalized}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== normalized) {
    throw new Error(`${label}: несуществующая дата «${raw}».`);
  }
  return normalized;
}

function normalizeImportNumber(value, field, label) {
  const normalized = typeof value === "number"
    ? value
    : Number(String(value ?? "").trim().replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(normalized) || normalized < 0 || normalized > 99999999.99) {
    throw new Error(`${label}: поле ${field} должно быть числом от 0 до 99999999.99.`);
  }
  return normalized;
}

function objectImportRows(value) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") {
    throw new Error("JSON должен содержать объект или массив записей.");
  }
  const arrays = Object.entries(value)
    .filter(([key, rows]) => Array.isArray(rows) && ["watersupply", "wastewater", "supply", "sewage"].includes(normalizeHeader(key)))
    .flatMap(([, rows]) => rows);
  return arrays.length ? arrays : [value];
}

async function readImportFile(file) {
  const text = (await file.text()).replace(/^\uFEFF/, "");
  const isJson = /\.json$/i.test(file.name) || /^[\s]*[\[{]/.test(text);
  let rows;
  try {
    rows = isJson ? objectImportRows(JSON.parse(text)) : parseCsv(text);
  } catch (error) {
    throw new Error(`${file.name}: ${error.message}`);
  }
  if (!rows.length) throw new Error(`${file.name}: файл не содержит строк данных.`);

  return rows.map((row, index) => {
    const source = `${file.name}, строка ${index + (isJson ? 1 : 2)}`;
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`${source}: ожидалась строка с именованными полями.`);
    }
    const mapped = {};
    for (const [key, value] of Object.entries(row)) {
      const field = importHeaderAliases.get(normalizeHeader(key));
      if (field) mapped[field] = value;
    }
    const recordDate = normalizeImportDate(mapped.record_date, source);
    const day = { record_date: recordDate };
    for (const field of importFields) {
      if (mapped[field] !== undefined && String(mapped[field]).trim() !== "") {
        day[field] = normalizeImportNumber(mapped[field], field, source);
      }
    }
    return day;
  });
}

async function collectImportDays(files) {
  const totalSize = [...files].reduce((sum, file) => sum + file.size, 0);
  if (totalSize > 3 * 1024 * 1024) {
    throw new Error("Общий размер файлов не должен превышать 3 МБ.");
  }
  const merged = new Map();
  for (const file of files) {
    for (const row of await readImportFile(file)) {
      const existing = merged.get(row.record_date) ?? { record_date: row.record_date };
      merged.set(row.record_date, { ...existing, ...row });
    }
  }

  const days = [...merged.values()].sort((left, right) => left.record_date.localeCompare(right.record_date));
  for (const day of days) {
    const missing = importFields.filter((field) => day[field] === undefined);
    if (missing.length) {
      throw new Error(`${formatDate(day.record_date)}: не найдены поля ${missing.join(", ")}. Для импорта двух таблиц выберите оба файла, содержащих совпадающие даты.`);
    }
  }
  return days;
}

function calculate(row) {
  const supplied = number(row.supplied_m3);
  const accounted = number(row.accounted_m3);
  const electricity = number(row.electricity_kwh);
  const incoming = number(row.incoming_m3);
  const treated = number(row.treated_m3);
  const waterDiffM3 = supplied - accounted;
  const wasteDiffM3 = incoming - treated;

  return {
    ...row,
    record_date: String(row.record_date).slice(0, 10),
    supplied,
    accounted,
    electricity,
    incoming,
    treated,
    waterDiffM3,
    waterDiffPct: supplied > 0 ? (waterDiffM3 / supplied) * 100 : 0,
    energyPerM3: supplied > 0 ? electricity / supplied : 0,
    wasteDiffM3,
    wasteDiffPct: incoming > 0 ? (Math.abs(wasteDiffM3) / incoming) * 100 : 0
  };
}

function normalizeStoredRecords(rows) {
  if (!Array.isArray(rows)) {
    throw new Error("Локальные данные должны быть массивом записей.");
  }

  const seenDates = new Set();
  return rows.map((row, index) => {
    const label = `Запись ${index + 1}`;
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`${label}: ожидался объект с данными дня.`);
    }

    const recordDate = String(row.record_date ?? "").slice(0, 10);
    const parsedDate = new Date(`${recordDate}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(recordDate) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== recordDate
    ) {
      throw new Error(`${label}: некорректная дата.`);
    }
    if (seenDates.has(recordDate)) {
      throw new Error(`${label}: дата ${recordDate} встречается больше одного раза.`);
    }
    seenDates.add(recordDate);

    const normalized = { record_date: recordDate };
    for (const field of storedFields) {
      const rawValue = row[field];
      const value = typeof rawValue === "number" ? rawValue : Number(rawValue);
      if (
        rawValue === "" ||
        rawValue === null ||
        rawValue === undefined ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 99999999.99
      ) {
        throw new Error(`${label}: поле ${field} должно быть числом от 0 до 99999999.99.`);
      }
      normalized[field] = value;
    }
    return normalized;
  }).sort((left, right) => left.record_date.localeCompare(right.record_date));
}

function persistRecords(nextRecords) {
  const normalized = normalizeStoredRecords(nextRecords);
  localStorage.setItem(recordsStorageKey, JSON.stringify(normalized));
  records = normalized.map(calculate);
  renderDashboard();
  return records;
}

function getPeriodDays(days) {
  if (!days.length || periodMode === "all") return days;

  const lastDate = days.at(-1).record_date;
  if (periodMode === "7" || periodMode === "14") {
    const start = new Date(`${lastDate}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - (Number(periodMode) - 1));
    const startDate = start.toISOString().slice(0, 10);
    return days.filter((day) => day.record_date >= startDate && day.record_date <= lastDate);
  }

  const from = elements.periodFrom.value;
  const to = elements.periodTo.value;
  return days.filter((day) =>
    (!from || day.record_date >= from) &&
    (!to || day.record_date <= to)
  );
}

function evaluateDay(day) {
  const metrics = [
    { type: "water", label: "Разница воды", value: day.waterDiffPct, threshold: thresholds.water },
    { type: "energy", label: "Удельный расход электроэнергии", value: day.energyPerM3, threshold: thresholds.energy },
    { type: "wastewater", label: "Разница стоков", value: day.wasteDiffPct, threshold: thresholds.wastewater }
  ];
  const anomalies = metrics
    .filter((metric) => metric.value > metric.threshold)
    .map((metric) => ({
      ...metric,
      severity: metric.value > metric.threshold * 1.5 ? "critical" : "attention",
      ratio: metric.threshold > 0 ? metric.value / metric.threshold : Number.POSITIVE_INFINITY
    }));

  return {
    ...day,
    anomalies,
    waterAnomaly: anomalies.some((anomaly) => anomaly.type === "water"),
    energyAnomaly: anomalies.some((anomaly) => anomaly.type === "energy"),
    wasteAnomaly: anomalies.some((anomaly) => anomaly.type === "wastewater"),
    severity: anomalies.some((anomaly) => anomaly.severity === "critical") ? "critical" : "attention"
  };
}

function setError(message) {
  elements.dataError.textContent = message;
  elements.dataError.hidden = !message;
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("notice-error", isError);
  elements.toast.classList.toggle("notice-success", !isError);
  elements.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 4500);
}

function loadData({ highlightDate = null } = {}) {
  setError("");
  try {
    const serialized = localStorage.getItem(recordsStorageKey);
    if (serialized === null) {
      const initialRecords = normalizeStoredRecords(demoRows);
      localStorage.setItem(recordsStorageKey, JSON.stringify(initialRecords));
      records = initialRecords.map(calculate);
    } else {
      records = normalizeStoredRecords(JSON.parse(serialized)).map(calculate);
    }

    if (highlightDate) {
      highlightedDate = highlightDate;
      window.clearTimeout(highlightTimer);
      highlightTimer = window.setTimeout(() => {
        highlightedDate = null;
        renderDashboard();
      }, 4500);
    }
    renderDashboard();
  } catch (error) {
    setError(`Не удалось загрузить данные из браузера: ${error.message}`);
    records = [];
    renderDashboard();
  }
}

function renderDashboard() {
  const days = getPeriodDays(records.map(evaluateDay));
  const anomalousDays = days.filter((day) => day.anomalies.length > 0);
  renderPeriod(days);
  renderKpis(days, anomalousDays);
  renderComparison(days);
  renderCharts(days);
  renderTable(days);
  renderInsights(days);
  renderChecks(days);
  const updatedPanels = document.querySelectorAll(".kpi-card, .comparison-panel, .chart-panel, .table-panel, .insight-panel");
  updatedPanels.forEach((panel) => panel.classList.remove("dashboard-updated"));
  requestAnimationFrame(() => updatedPanels.forEach((panel) => panel.classList.add("dashboard-updated")));
}

function renderPeriod(days) {
  elements.period.textContent = days.length
    ? `${formatDate(days[0].record_date)} — ${formatDate(days.at(-1).record_date)} · ${days.length} дн.`
    : "Нет данных в выбранном диапазоне";
}

function renderKpis(days, anomalousDays) {
  const total = (key) => days.reduce((sum, day) => sum + day[key], 0);
  const supplied = total("supplied");
  const accounted = total("accounted");
  const incoming = total("incoming");
  const treated = total("treated");
  const accountedShare = supplied ? (accounted / supplied) * 100 : 0;
  const treatedShare = incoming ? (treated / incoming) * 100 : 0;
  const averageWaterPercent = days.length
    ? days.reduce((sum, day) => sum + day.waterDiffPct, 0) / days.length
    : 0;
  const averageEnergyRate = supplied ? total("electricity") / supplied : 0;
  const anomalyShare = days.length ? (anomalousDays.length / days.length) * 100 : 0;
  const meterWidth = (value) => `${Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0))}%`;
  const thresholdShare = (value, threshold) => threshold > 0
    ? (value / threshold) * 100
    : value > 0 ? 100 : 0;

  document.querySelector("#kpi-supplied").textContent = `${format(supplied)} м³`;
  document.querySelector("#kpi-accounted").textContent = `${format(accounted)} м³`;
  document.querySelector("#kpi-water-difference").textContent = `${format(supplied - accounted)} м³`;
  document.querySelector("#kpi-water-percent").textContent = `${format(averageWaterPercent)}%`;
  document.querySelector("#kpi-energy-rate").textContent = `${format(averageEnergyRate)} кВт·ч/м³`;
  document.querySelector("#kpi-energy").textContent = `${format(total("electricity"))} кВт·ч`;
  document.querySelector("#kpi-treated-share").textContent = `${format(treatedShare, 1)}%`;
  document.querySelector("#kpi-treated").textContent = `${format(incoming - treated)} м³`;
  document.querySelector("#kpi-anomaly-days").textContent = `${anomalousDays.length} дн.`;
  document.querySelector("#kpi-anomaly-share").textContent =
    `${format(anomalyShare, 1)}% периода`;

  elements.heroReceivedShare.textContent = `${format(accountedShare, 1)}%`;
  elements.heroReceivedRing.style.setProperty("--share", meterWidth(accountedShare));
  elements.heroReceivedRing.setAttribute(
    "aria-label",
    `${format(accountedShare, 1)}% поданной воды учтено у потребителей`
  );
  elements.heroSummaryStatus.textContent = !days.length
    ? "Нет данных за выбранный период"
    : anomalousDays.length
      ? `Порог превышен в ${anomalousDays.length} из ${days.length} дн.`
      : "Превышений заданных порогов нет";
  elements.heroSummary.classList.toggle("has-alert", anomalousDays.length > 0);

  const waterMeterShare = thresholdShare(averageWaterPercent, thresholds.water);
  const energyMeterShare = thresholdShare(averageEnergyRate, thresholds.energy);
  elements.kpiMeters.supplied.style.width = meterWidth(accountedShare);
  elements.kpiMeters.water.style.width = meterWidth(waterMeterShare);
  elements.kpiMeters.energy.style.width = meterWidth(energyMeterShare);
  elements.kpiMeters.treated.style.width = meterWidth(treatedShare);
  elements.kpiMeters.anomalies.style.width = meterWidth(anomalyShare);
  document.querySelector(".kpi-amber").classList.toggle(
    "is-alert",
    days.some((day) => day.waterAnomaly)
  );
  document.querySelector(".kpi-violet").classList.toggle(
    "is-alert",
    days.some((day) => day.energyAnomaly)
  );
  document.querySelector(".kpi-teal").classList.toggle(
    "is-alert",
    days.some((day) => day.wasteAnomaly)
  );
}

function mean(days, selector) {
  return days.length
    ? days.reduce((sum, day) => sum + selector(day), 0) / days.length
    : null;
}

function renderComparison(days) {
  if (!days.length) {
    elements.comparison.innerHTML = '<p class="insight-placeholder">Нет данных для выбранного периода.</p>';
    return;
  }

  const normalDays = days.filter((day) => day.anomalies.length === 0);
  const deviationDays = days.filter((day) => day.anomalies.length > 0);
  const metrics = [
    {
      label: "Разница воды",
      unit: "п.п.",
      normal: mean(normalDays, (day) => day.waterDiffPct),
      deviation: mean(deviationDays, (day) => day.waterDiffPct),
      detail: (group) => group.length
        ? `${format(mean(group, (day) => day.waterDiffPct))}% · ${format(mean(group, (day) => day.waterDiffM3))} м³/день`
        : "Нет дней"
    },
    {
      label: "Удельный расход энергии",
      unit: "кВт·ч/м³",
      normal: mean(normalDays, (day) => day.energyPerM3),
      deviation: mean(deviationDays, (day) => day.energyPerM3),
      detail: (group) => group.length
        ? `${format(mean(group, (day) => day.energyPerM3), 3)} кВт·ч/м³`
        : "Нет дней"
    },
    {
      label: "Разница стоков",
      unit: "п.п.",
      normal: mean(normalDays, (day) => day.wasteDiffPct),
      deviation: mean(deviationDays, (day) => day.wasteDiffPct),
      detail: (group) => group.length
        ? `${format(mean(group, (day) => day.wasteDiffPct))}% · ${format(mean(group, (day) => Math.abs(day.wasteDiffM3)))} м³/день`
        : "Нет дней"
    }
  ];

  elements.comparison.innerHTML = metrics.map((metric) => {
    let change = "Недостаточно данных";
    if (metric.normal !== null && metric.deviation !== null) {
      const difference = metric.deviation - metric.normal;
      const relative = metric.normal !== 0
        ? ` (${format((difference / Math.abs(metric.normal)) * 100, 1)}%)`
        : "";
      change = `${difference > 0 ? "+" : ""}${format(difference, 3)} ${metric.unit}${relative}`;
    }
    return `<article class="comparison-row">
      <strong class="comparison-metric">${metric.label}</strong>
      <div class="comparison-value comparison-normal">
        <span>Норма · ${normalDays.length} дн.</span>
        <strong>${metric.detail(normalDays)}</strong>
      </div>
      <div class="comparison-value comparison-deviation">
        <span>Отклонения · ${deviationDays.length} дн.</span>
        <strong>${metric.detail(deviationDays)}</strong>
      </div>
      <div class="comparison-change">
        <span>Разница средних</span>
        <strong>${change}</strong>
      </div>
    </article>`;
  }).join("");
}

function chartOptions(days, { axisTitle = "Объём, м³", values = [] } = {}) {
  const gridColor = "rgba(45, 75, 92, 0.08)";
  const finiteValues = values.filter(Number.isFinite);
  const low = finiteValues.length ? Math.min(...finiteValues) : 0;
  const high = finiteValues.length ? Math.max(...finiteValues) : 1;
  const step = axisTitle === "кВт·ч/м³" ? 0.05 : 10;
  const padding = Math.max((high - low) * 0.24, step * 2);
  const min = Math.max(0, Math.floor((low - padding) / step) * step);
  const max = Math.ceil((high + padding) / step) * step;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    animation: { duration: reducedMotion ? 0 : 1000, easing: "easeOutQuart" },
    transitions: {
      active: { animation: { duration: reducedMotion ? 0 : 280 } }
    },
    plugins: {
      legend: {
        position: "bottom",
        align: "start",
        labels: {
          usePointStyle: true,
          pointStyle: "line",
          boxWidth: 18,
          boxHeight: 8,
          padding: 20,
          color: "#627b88",
          font: { family: "DM Sans", size: 10, weight: "600" }
        }
      },
      tooltip: {
        backgroundColor: "rgba(18, 49, 66, 0.96)",
        titleColor: "#eaf7f8",
        bodyColor: "#d6e8eb",
        borderColor: "rgba(185, 225, 230, 0.2)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        displayColors: true,
        titleFont: { family: "DM Sans", size: 11, weight: "700" },
        bodyFont: { family: "DM Sans", size: 10 },
        callbacks: {
          title: (items) => items.length ? formatDate(items[0].label) : "",
          label: (context) => {
            const suffix = context.chart.canvas.id === "energy-chart" ? " кВт·ч/м³" : " м³";
            return `${context.dataset.label}: ${format(context.parsed.y)}${suffix}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: "#8797a2",
          maxTicksLimit: 8,
          maxRotation: 0,
          padding: 7,
          font: { family: "DM Sans", size: 9, weight: "500" },
          callback: (_value, index) => {
            const date = days[index]?.record_date;
            return date
              ? new Date(`${date}T00:00:00Z`).toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
                timeZone: "UTC"
              })
              : "";
          }
        }
      },
      y: {
        min,
        max: max > min ? max : min + step,
        beginAtZero: false,
        grid: { color: gridColor, drawTicks: false },
        border: { display: false },
        ticks: {
          color: "#8797a2",
          padding: 10,
          callback: (value) => format(value, axisTitle === "кВт·ч/м³" ? 2 : 0),
          font: { family: "DM Sans", size: 9 }
        },
        title: {
          display: true,
          text: axisTitle,
          color: "#81949e",
          font: { family: "DM Sans", size: 9, weight: "500" }
        }
      }
    }
  }
}

function updateChart(key, canvasId, days, datasets, options) {
  const labels = days.map((day) => day.record_date);
  const canvas = document.getElementById(canvasId);
  if (!globalThis.Chart || !canvas || !canvas.getClientRects().length) {
    return;
  }
  if (!charts[key]) {
    charts[key] = new Chart(canvas, {
      type: "line",
      data: { labels, datasets },
      options
    });
    return;
  }
  charts[key].data.labels = labels;
  charts[key].data.datasets = datasets;
  charts[key].options = options;
  charts[key].update();
}

function lineDataset(label, data, color, yAxisID, extra = {}) {
  return {
    label,
    data,
    yAxisID,
    borderColor: color,
    backgroundColor: color,
    borderWidth: extra.borderWidth ?? 2.5,
    borderDash: extra.borderDash ?? [],
    pointRadius: extra.pointRadius ?? 2.5,
    pointHoverRadius: 7,
    pointHitRadius: 12,
    pointBorderWidth: 2,
    pointBackgroundColor: color,
    tension: 0.42,
    cubicInterpolationMode: "monotone",
    borderCapStyle: "round",
    borderJoinStyle: "round",
    fill: false,
    ...extra
  };
}

function anomalyColor(day, type, defaultColor) {
  const anomaly = day.anomalies.find((item) => item.type === type);
  if (!anomaly) return defaultColor;
  return anomaly.severity === "critical" ? "#c94d49" : "#df9138";
}

function renderCharts(days) {
  const waterOptions = chartOptions(days, {
    values: days.flatMap((day) => [day.supplied, day.accounted])
  });
  const energyOptions = chartOptions(days, {
    axisTitle: "кВт·ч/м³",
    values: [...days.map((day) => day.energyPerM3), thresholds.energy]
  });
  const wastewaterOptions = chartOptions(days, {
    values: days.flatMap((day) => [day.incoming, day.treated])
  });
  document.querySelector("#water-threshold-label").textContent =
    `Порог разницы ${format(thresholds.water, 1)}%`;
  document.querySelector("#energy-threshold-label").textContent =
    `Порог ${format(thresholds.energy, 2)} кВт·ч/м³`;
  document.querySelector("#wastewater-threshold-label").textContent =
    `Порог разницы ${format(thresholds.wastewater, 1)}%`;

  updateChart("water", "water-chart", days, [
    lineDataset("Подано в сеть", days.map((day) => day.supplied), "#3c95c1", "y", {
      fill: true,
      backgroundColor: ({ chart }) => {
        const { ctx, chartArea } = chart;
        if (!chartArea) return "rgba(60, 149, 193, 0.16)";
        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        gradient.addColorStop(0, "rgba(60, 149, 193, 0.34)");
        gradient.addColorStop(1, "rgba(60, 149, 193, 0.015)");
        return gradient;
      },
      pointRadius: days.map((day) => day.waterAnomaly ? 6 : 2),
      pointBackgroundColor: days.map((day) => anomalyColor(day, "water", "#398db7")),
      pointBorderColor: days.map((day) => anomalyColor(day, "water", "#398db7")),
    }),
    lineDataset("Учтено у потребителей", days.map((day) => day.accounted), "#36ad99", "y", {
      fill: "-1",
      backgroundColor: "rgba(54, 173, 153, 0.12)",
      pointRadius: 2,
      pointBackgroundColor: days.map((day) => anomalyColor(day, "water", "#36ad99")),
      pointBorderColor: days.map((day) => anomalyColor(day, "water", "#36ad99"))
    })
  ], waterOptions);

  updateChart("energy", "energy-chart", days, [
    lineDataset("Удельный расход", days.map((day) => day.energyPerM3), "#8474c1", "y", {
      fill: true,
      backgroundColor: "rgba(132, 116, 193, 0.2)",
      pointBackgroundColor: days.map((day) => anomalyColor(day, "energy", "#8474c1")),
      pointBorderColor: days.map((day) => anomalyColor(day, "energy", "#8474c1")),
      pointRadius: days.map((day) => day.energyAnomaly ? 6 : 2)
    }),
    lineDataset(`Порог ${format(thresholds.energy, 2)}`, days.map(() => thresholds.energy), "#c58d55", "y", {
      borderWidth: 1.8,
      borderDash: [6, 5],
      pointRadius: 0
    })
  ], energyOptions);

  updateChart("wastewater", "wastewater-chart", days, [
    lineDataset("Поступило", days.map((day) => day.incoming), "#3c95c1", "y", {
      fill: true,
      backgroundColor: "rgba(60, 149, 193, 0.2)",
      pointRadius: days.map((day) => day.wasteAnomaly ? 6 : 2),
      pointBackgroundColor: days.map((day) => anomalyColor(day, "wastewater", "#398db7")),
      pointBorderColor: days.map((day) => anomalyColor(day, "wastewater", "#398db7")),
    }),
    lineDataset("Обработано", days.map((day) => day.treated), "#36ad99", "y", {
      fill: "-1",
      backgroundColor: "rgba(54, 173, 153, 0.12)",
      pointRadius: 2,
      pointBackgroundColor: days.map((day) => anomalyColor(day, "wastewater", "#36ad99")),
      pointBorderColor: days.map((day) => anomalyColor(day, "wastewater", "#36ad99"))
    })
  ], wastewaterOptions);
}

function renderTable(allDays) {
  const filtered = elements.dayFilter.value === "anomalies"
    ? allDays.filter((day) => day.anomalies.length > 0)
    : allDays;

  elements.tableRowCount.textContent = `Показано ${filtered.length} из ${allDays.length} дн.`;
  if (!filtered.length) {
    const message = allDays.length ? "Дней с отклонениями нет." : "Нет данных за выбранный период.";
    elements.tableBody.innerHTML = `<tr><td class="table-empty" colspan="12">${message}</td></tr>`;
    elements.tableFoot.innerHTML = "";
    return;
  }

  elements.tableBody.innerHTML = filtered.map((day) => {
    const isAnomaly = day.anomalies.length > 0;
    const rowClass = day.record_date === highlightedDate ? ' class="row-recent"' : "";
    const status = isAnomaly
      ? `<div class="status-stack">
          <span class="severity-badge severity-${day.severity}" title="${escapeHtml(day.anomalies.map((item) => item.label).join(", "))}">${day.severity === "critical" ? "Критично" : "Внимание"}</span>
          ${day.anomalies.length > 1 ? '<span class="combined-tag">Комбинированное</span>' : ""}
        </div>`
      : '<span class="status-badge status-ok">Норма</span>';
    const metricSeverity = (type) => day.anomalies.find((anomaly) => anomaly.type === type)?.severity;
    const waterCellClass = day.waterAnomaly ? `cell-anomaly cell-water cell-${metricSeverity("water")}` : "";
    const energyCellClass = day.energyAnomaly ? `cell-anomaly cell-energy cell-${metricSeverity("energy")}` : "";
    const wasteCellClass = day.wasteAnomaly ? `cell-anomaly cell-wastewater cell-${metricSeverity("wastewater")}` : "";
    return `<tr${rowClass}>
      <td>${escapeHtml(formatDate(day.record_date))}</td>
      <td>${format(day.supplied)}</td>
      <td>${format(day.accounted)}</td>
      <td class="${waterCellClass}">${format(day.waterDiffM3)}</td>
      <td class="${waterCellClass}">${format(day.waterDiffPct)}%</td>
      <td>${format(day.electricity)}</td>
      <td class="${energyCellClass}">${format(day.energyPerM3, 3)}</td>
      <td>${format(day.incoming)}</td>
      <td>${format(day.treated)}</td>
      <td class="${wasteCellClass}">${format(day.wasteDiffM3)} / ${format(day.wasteDiffPct)}%</td>
      <td>${status}</td>
      <td class="table-actions-cell no-print">
        <div class="row-actions">
          <button class="row-action" type="button" data-action="edit" data-date="${escapeHtml(day.record_date)}">Изменить</button>
          <button class="row-action row-action-delete" type="button" data-action="delete" data-date="${escapeHtml(day.record_date)}">Удалить</button>
        </div>
      </td>
    </tr>`;
  }).join("");

  const sum = (key) => filtered.reduce((accumulator, day) => accumulator + day[key], 0);
  const average = (key) => filtered.reduce((accumulator, day) => accumulator + day[key], 0) / filtered.length;
  const supplied = sum("supplied");
  const incoming = sum("incoming");
  elements.tableFoot.innerHTML = `<tr>
    <td>ИТОГО / СРЕДНЕЕ</td>
    <td>${format(supplied)}</td>
    <td>${format(sum("accounted"))}</td>
    <td>${format(sum("waterDiffM3"))}</td>
    <td>${format(average("waterDiffPct"))}%</td>
    <td>${format(sum("electricity"))}</td>
    <td>${format(supplied ? sum("electricity") / supplied : 0, 3)}</td>
    <td>${format(incoming)}</td>
    <td>${format(sum("treated"))}</td>
    <td>${format(sum("wasteDiffM3"))} / ${format(average("wasteDiffPct"))}%</td>
    <td>—</td>
    <td class="no-print">—</td>
  </tr>`;
}

function renderInsights(days) {
  const anomalyDays = days.filter((day) => day.anomalies.length > 0);
  if (!anomalyDays.length) {
    elements.insights.innerHTML = '<p class="insight-placeholder">За выбранный период превышений заданных порогов не обнаружено.</p>';
    return;
  }

  const rankedDays = [...anomalyDays].sort((left, right) => {
    const leftSeverity = left.severity === "critical" ? 2 : 1;
    const rightSeverity = right.severity === "critical" ? 2 : 1;
    if (leftSeverity !== rightSeverity) return rightSeverity - leftSeverity;

    const leftRatio = Math.max(...left.anomalies.map((anomaly) => anomaly.ratio));
    const rightRatio = Math.max(...right.anomalies.map((anomaly) => anomaly.ratio));
    if (leftRatio !== rightRatio) return leftRatio > rightRatio ? -1 : 1;
    if (left.anomalies.length !== right.anomalies.length) {
      return right.anomalies.length - left.anomalies.length;
    }
    return right.record_date.localeCompare(left.record_date);
  }).slice(0, 3);

  elements.insights.innerHTML = rankedDays.map((day) => {
    const severityLabel = day.severity === "critical" ? "Критично" : "Внимание";
    const severityClass = `severity-${day.severity}`;
    const metrics = day.anomalies.map((anomaly) => {
      const metricSeverity = anomaly.severity === "critical" ? "Критично" : "Внимание";
      const metricBadge = `<span class="metric-severity severity-${anomaly.severity}">${metricSeverity}</span>`;
      if (anomaly.type === "water") {
        return `<li><strong>Разница воды:</strong> ${metricBadge} ${format(day.waterDiffM3)} м³ (${format(day.waterDiffPct)}%, порог ${format(thresholds.water, 1)}%); подано ${format(day.supplied)} м³, учтено ${format(day.accounted)} м³.</li>`;
      }
      if (anomaly.type === "energy") {
        return `<li><strong>Электроэнергия:</strong> ${metricBadge} ${format(day.electricity)} кВт·ч, удельный расход ${format(day.energyPerM3, 3)} кВт·ч/м³ (порог ${format(thresholds.energy, 2)}).</li>`;
      }
      return `<li><strong>Разница стоков:</strong> ${metricBadge} ${format(day.wasteDiffM3)} м³ (${format(day.wasteDiffPct)}%, порог ${format(thresholds.wastewater, 1)}%); поступило ${format(day.incoming)} м³, обработано ${format(day.treated)} м³.</li>`;
    }).join("");

    return `<article class="anomaly-card ${severityClass}">
      <header class="anomaly-card-header">
        <strong>${escapeHtml(formatDate(day.record_date))}</strong>
        <span class="severity-badge ${severityClass}">${severityLabel}</span>
        ${day.anomalies.length > 1 ? `<span class="combined-tag">Комбинированное · ${day.anomalies.length} типа</span>` : ""}
      </header>
      <ul class="anomaly-metrics">${metrics}</ul>
    </article>`;
  }).join("");
}

function renderChecks(days) {
  const definitions = {
    water: {
      title: "Разница поданной и учтённой воды",
      checks: [
        "Проверить исправность и поверку узла учёта на выходе в сеть и счётчиков у потребителей.",
        "Сверить журналы показаний, время снятия данных и корректность ручного ввода.",
        "Оценить вероятность утечки на магистралях или неучтённого водоразбора. Разница объёмов сама по себе утечку не доказывает."
      ]
    },
    energy: {
      title: "Удельный расход электроэнергии",
      checks: [
        "Проверить режим работы насосных станций и соответствие фактической подачи расчётной.",
        "Исключить работу при пониженной подаче или в режиме рециркуляции.",
        "Осмотреть положение задвижек и сверить показания электросчётчика с журналом энергопотребления и наработкой насосов."
      ]
    },
    wastewater: {
      title: "Разница поступивших и обработанных стоков",
      checks: [
        "Проверить расходомеры на входе и на очистных сооружениях, включая исправность и поверку.",
        "Сверить журналы и события возможных переливов, байпасов и залповых или несанкционированных сбросов.",
        "Проверить уровень временного накопления стоков в резервуарах. Разница сама по себе не доказывает сброс."
      ]
    }
  };
  const anomalyDays = days.filter((day) => day.anomalies.length > 0);
  const activeTypes = new Set(anomalyDays.flatMap((day) => day.anomalies.map((anomaly) => anomaly.type)));
  if (!activeTypes.size) {
    elements.checks.innerHTML = '<p class="insight-placeholder">Пока нет отклонений, требующих проверки.</p>';
    return;
  }

  const typeChecks = [...activeTypes].map((type) => {
    const dates = anomalyDays
      .filter((day) => day.anomalies.some((anomaly) => anomaly.type === type))
      .map((day) => formatDate(day.record_date));
    const definition = definitions[type];
    return `<section class="check-type check-${type}">
      <h4>${definition.title}</h4>
      <p class="check-dates">Даты: ${dates.map(escapeHtml).join(", ")}</p>
      <ul>${definition.checks.map((check) => `<li>${check}</li>`).join("")}</ul>
    </section>`;
  });

  const combinedDates = anomalyDays
    .filter((day) => day.anomalies.length > 1)
    .map((day) => formatDate(day.record_date));
  if (combinedDates.length) {
    typeChecks.push(`<section class="check-type check-combined">
      <h4>Комбинированные отклонения</h4>
      <p class="check-dates">Даты: ${combinedDates.map(escapeHtml).join(", ")}</p>
      <ul>
        <li>Сопоставить время показаний узлов учёта, энергосчётчика и расходомеров с журналом смены.</li>
        <li>Проверить, совпадают ли отклонения с переключением насосов, рециркуляцией или изменением давления.</li>
        <li>Рассматривать совпадение показателей как повод для комплексной проверки, а не как доказательство причинно-следственной связи.</li>
      </ul>
    </section>`);
  }

  elements.checks.innerHTML = typeChecks.join("");
}

function initAnalystNote() {
  const storageKey = "water-monitoring-analyst-note";
  try {
    elements.analystNote.value = localStorage.getItem(storageKey) ?? "";
  } catch {
    elements.analystNoteStatus.textContent = "Локальное хранилище недоступно; заметка не сохранится.";
  }

  elements.analystNote.addEventListener("input", () => {
    try {
      localStorage.setItem(storageKey, elements.analystNote.value);
      elements.analystNoteStatus.textContent = "Заметка сохранена в этом браузере";
    } catch {
      elements.analystNoteStatus.textContent = "Не удалось сохранить заметку локально.";
    }
  });
}

function setReportPhotoStatus(message, isError = false) {
  elements.reportPhotoStatus.textContent = message;
  elements.reportPhotoStatus.classList.toggle("is-error", isError);
}

function renderReportPhotos() {
  elements.reportPhotoPreview.replaceChildren();
  reportPhotos.forEach((photo) => {
    const card = document.createElement("article");
    card.className = "report-photo-card";

    const image = document.createElement("img");
    image.src = photo.previewUrl;
    image.alt = `Предпросмотр: ${photo.file.name}`;
    image.loading = "lazy";

    const footer = document.createElement("footer");
    const name = document.createElement("span");
    name.textContent = photo.file.name;

    const actions = document.createElement("div");
    const download = document.createElement("button");
    download.type = "button";
    download.textContent = "Скачать";
    download.setAttribute("aria-label", `Скачать фото ${photo.file.name}`);
    download.addEventListener("click", () => {
      const link = document.createElement("a");
      link.href = photo.previewUrl;
      link.download = photo.file.name;
      link.click();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Убрать";
    remove.setAttribute("aria-label", `Убрать фото ${photo.file.name}`);
    remove.addEventListener("click", () => {
      URL.revokeObjectURL(photo.previewUrl);
      reportPhotos = reportPhotos.filter((item) => item.id !== photo.id);
      renderReportPhotos();
      setReportPhotoStatus(`Добавлено фото: ${reportPhotos.length} из 4.`);
    });

    actions.append(download, remove);
    footer.append(name, actions);
    card.append(image, footer);
    elements.reportPhotoPreview.append(card);
  });
}

function addReportPhotos(files) {
  const maxPhotos = 4;
  const maxPhotoBytes = 8 * 1024 * 1024;
  const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const rejected = [];

  for (const file of files) {
    if (!acceptedTypes.has(file.type)) {
      rejected.push(`${file.name}: выберите JPG, PNG или WebP`);
      continue;
    }
    if (file.size > maxPhotoBytes) {
      rejected.push(`${file.name}: размер больше 8 МБ`);
      continue;
    }
    if (reportPhotos.length >= maxPhotos) {
      rejected.push("Можно добавить не более 4 фотографий");
      break;
    }
    reportPhotos.push({
      id: ++reportPhotoSequence,
      file,
      previewUrl: URL.createObjectURL(file)
    });
  }

  renderReportPhotos();
  if (rejected.length) {
    setReportPhotoStatus(`Не все фото добавлены. ${rejected.join(". ")}. Добавлено: ${reportPhotos.length} из 4.`, true);
  } else {
    setReportPhotoStatus(`Добавлено фото: ${reportPhotos.length} из 4.`);
  }
}

function stopReportCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  elements.reportCamera.srcObject = null;
  elements.reportCamera.hidden = true;
  elements.reportCapturePhoto.hidden = true;
  elements.reportStopCamera.hidden = true;
  elements.reportStartCamera.hidden = false;
}

async function startReportCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setReportPhotoStatus("Камера недоступна: откройте сайт через HTTPS или localhost в браузере с поддержкой камеры.", true);
    return;
  }

  elements.reportStartCamera.disabled = true;
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    elements.reportCamera.srcObject = cameraStream;
    await elements.reportCamera.play();
    elements.reportCamera.hidden = false;
    elements.reportCapturePhoto.hidden = false;
    elements.reportStopCamera.hidden = false;
    elements.reportStartCamera.hidden = true;
    setReportPhotoStatus("Камера включена. Сделайте снимок, когда наведёте её на проблему.");
  } catch (error) {
    stopReportCamera();
    const message = error.name === "NotAllowedError"
      ? "Доступ к камере не разрешён. Разрешите его в настройках браузера и попробуйте снова."
      : error.name === "NotFoundError"
        ? "Камера не найдена на этом устройстве."
        : `Не удалось включить камеру: ${error.message}`;
    setReportPhotoStatus(message, true);
  } finally {
    elements.reportStartCamera.disabled = false;
  }
}

function captureReportPhoto() {
  const video = elements.reportCamera;
  if (!cameraStream || !video.videoWidth || !video.videoHeight) {
    setReportPhotoStatus("Камера ещё не готова. Подождите немного и попробуйте снова.", true);
    return;
  }
  if (reportPhotos.length >= 4) {
    setReportPhotoStatus("Можно добавить не более 4 фотографий.", true);
    return;
  }

  const scale = Math.min(1, 1600 / video.videoWidth, 1200 / video.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    setReportPhotoStatus("Не удалось подготовить снимок: рисование в браузере недоступно.", true);
    return;
  }
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  canvas.toBlob((blob) => {
    if (!blob) {
      setReportPhotoStatus("Не удалось подготовить снимок. Попробуйте ещё раз.", true);
      return;
    }
    const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
    addReportPhotos([file]);
  }, "image/jpeg", 0.84);
}

function prepareReportEmail(event) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(elements.reportForm).entries());
  const recipient = elements.reportRecipient.getAttribute("href").slice("mailto:".length);
  const subject = `[Водоконтроль] ${values.issue_type} — ${values.location}`;
  const body = [
    "Сообщение о проблеме в системе водоснабжения",
    "",
    `Тип: ${values.issue_type}`,
    `Место: ${values.location}`,
    `Описание: ${values.description}`,
    `Фотографий подготовлено: ${reportPhotos.length}`,
    "",
    "Пожалуйста, приложите скачанные фотографии к этому письму и нажмите «Отправить»."
  ].join("\n");
  const link = document.createElement("a");
  link.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  link.click();
  stopReportCamera();
  setReportPhotoStatus("Черновик подготовлен. Скачайте фото из превью, приложите их к письму и нажмите «Отправить».");
}

function resetDayForm() {
  elements.form.reset();
  elements.form.elements.record_date.disabled = false;
  editingDate = null;
  elements.formHeading.textContent = "Добавить новый день";
  elements.saveDayLabel.textContent = "Сохранить и пересчитать";
  elements.cancelEditButton.hidden = true;
}

function startEditing(day) {
  editingDate = day.record_date;
  elements.form.elements.record_date.value = day.record_date;
  elements.form.elements.record_date.disabled = true;
  elements.form.elements.supplied_m3.value = day.supplied;
  elements.form.elements.accounted_m3.value = day.accounted;
  elements.form.elements.electricity_kwh.value = day.electricity;
  elements.form.elements.incoming_m3.value = day.incoming;
  elements.form.elements.treated_m3.value = day.treated;
  elements.formHeading.textContent = `Изменить данные за ${formatDate(day.record_date)}`;
  elements.saveDayLabel.textContent = "Сохранить изменения";
  elements.cancelEditButton.hidden = false;
  elements.form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function csvCell(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function downloadCsv() {
  const headers = [
    "record_date",
    "supplied_m3",
    "accounted_m3",
    "water_diff_m3",
    "water_diff_pct",
    "electricity_kwh",
    "energy_per_m3",
    "incoming_m3",
    "treated_m3",
    "wastewater_diff_m3",
    "wastewater_diff_pct",
    "status",
    "anomalies"
  ];
  const rows = getPeriodDays(records.map(evaluateDay)).map((day) => [
    day.record_date,
    day.supplied,
    day.accounted,
    day.waterDiffM3,
    day.waterDiffPct,
    day.electricity,
    day.energyPerM3,
    day.incoming,
    day.treated,
    day.wasteDiffM3,
    day.wasteDiffPct,
    day.anomalies.length
      ? day.severity === "critical" ? "Критично" : "Внимание"
      : "Норма",
    day.anomalies.map((anomaly) => anomaly.label).join("; ")
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "water-monitoring-report.csv";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function updateThresholds() {
  const values = {
    water: elements.thresholds.water.value,
    energy: elements.thresholds.energy.value,
    wastewater: elements.thresholds.wastewater.value
  };
  let valid = true;

  for (const [key, input] of Object.entries(elements.thresholds)) {
    const raw = values[key];
    const value = Number(raw);
    const max = key === "energy" ? Number.POSITIVE_INFINITY : 100;
    const isValid = raw !== "" && Number.isFinite(value) && value >= 0 && value <= max;
    input.setAttribute("aria-invalid", String(!isValid));
    valid &&= isValid;
  }
  if (!valid) return;

  thresholds = {
    water: Number(values.water),
    energy: Number(values.energy),
    wastewater: Number(values.wastewater)
  };
  renderDashboard();
}

function setPeriodPreset(mode) {
  periodMode = mode;
  elements.periodFrom.value = "";
  elements.periodTo.value = "";
  elements.periodError.hidden = true;
  elements.periodFrom.removeAttribute("aria-invalid");
  elements.periodTo.removeAttribute("aria-invalid");
  elements.periodButtons.forEach((button) => {
    const active = button.dataset.period === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderDashboard();
}

function updateCustomPeriod() {
  const from = elements.periodFrom.value;
  const to = elements.periodTo.value;
  const invalid = Boolean(from && to && from > to);
  elements.periodFrom.setAttribute("aria-invalid", String(invalid));
  elements.periodTo.setAttribute("aria-invalid", String(invalid));
  elements.periodError.textContent = invalid ? "Дата «От» не может быть позже даты «До»." : "";
  elements.periodError.hidden = !invalid;
  if (invalid) return;

  periodMode = from || to ? "custom" : "all";
  elements.periodButtons.forEach((button) => {
    const active = button.dataset.period === periodMode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderDashboard();
}

elements.periodButtons.forEach((button) => {
  button.addEventListener("click", () => setPeriodPreset(button.dataset.period));
});
elements.periodFrom.addEventListener("change", updateCustomPeriod);
elements.periodTo.addEventListener("change", updateCustomPeriod);

elements.reportChoosePhotos.addEventListener("click", () => elements.reportPhotoInput.click());
elements.reportPhotoInput.addEventListener("change", () => {
  addReportPhotos([...elements.reportPhotoInput.files]);
  elements.reportPhotoInput.value = "";
});
elements.reportStartCamera.addEventListener("click", startReportCamera);
elements.reportCapturePhoto.addEventListener("click", captureReportPhoto);
elements.reportStopCamera.addEventListener("click", () => {
  stopReportCamera();
  setReportPhotoStatus("Камера выключена.");
});
elements.reportForm.addEventListener("submit", prepareReportEmail);
window.addEventListener("pagehide", stopReportCamera);
window.addEventListener("waterdashboard:pagechange", () => {
  if (document.documentElement.dataset.page !== "data") stopReportCamera();
});

elements.dayFilter.addEventListener("change", () => renderDashboard());

elements.presentationToggle.addEventListener("click", () => {
  const active = document.body.classList.toggle("presentation-mode");
  elements.presentationToggle.setAttribute("aria-pressed", String(active));
  elements.presentationToggle.textContent = active ? "Выйти из защиты" : "Режим презентации";
});

elements.tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action][data-date]");
  if (!button) return;
  const day = records.find((item) => item.record_date === button.dataset.date);
  if (!day) return;

  if (button.dataset.action === "edit") {
    startEditing(day);
    return;
  }
  if (button.dataset.action !== "delete") return;
  if (!window.confirm(`Удалить данные за ${formatDate(day.record_date)}? Это действие нельзя отменить.`)) {
    return;
  }

  button.disabled = true;
  try {
    persistRecords(records.filter((item) => item.record_date !== day.record_date));
    if (editingDate === day.record_date) resetDayForm();
    showToast("Запись удалена из локального хранилища браузера.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    if (button.isConnected) button.disabled = false;
  }
});

elements.cancelEditButton.addEventListener("click", resetDayForm);

Object.values(elements.thresholds).forEach((input) => {
  input.addEventListener("input", updateThresholds);
});

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = elements.form.querySelector('button[type="submit"]');
  const formData = new FormData(elements.form);
  const payload = Object.fromEntries(formData.entries());
  payload.record_date = editingDate ?? payload.record_date;
  for (const key of ["supplied_m3", "accounted_m3", "electricity_kwh", "incoming_m3", "treated_m3"]) {
    payload[key] = Number(payload[key]);
  }
  button.disabled = true;
  setError("");
  try {
    const normalized = normalizeStoredRecords([payload])[0];
    persistRecords([
      ...records.filter((item) => item.record_date !== normalized.record_date),
      normalized
    ]);
    elements.dayFilter.value = "all";
    loadData({ highlightDate: payload.record_date });
    resetDayForm();
    showToast("Данные дня сохранены в этом браузере.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
  }
});

elements.importButton.addEventListener("click", () => elements.importFiles.click());

elements.importFiles.addEventListener("change", async () => {
  const files = [...elements.importFiles.files];
  elements.importFiles.value = "";
  if (!files.length) return;

  elements.importButton.disabled = true;
  setError("");
  try {
    const days = await collectImportDays(files);
    const merged = new Map(records.map((record) => [
      record.record_date,
      normalizeStoredRecords([record])[0]
    ]));
    days.forEach((day) => merged.set(day.record_date, day));
    persistRecords([...merged.values()]);
    await loadData();
    showToast(`Импортировано дней: ${days.length}. Изменения сохранены в этом браузере.`);
  } catch (error) {
    showToast(error.message, true);
  } finally {
    elements.importButton.disabled = false;
  }
});

elements.exportButton.addEventListener("click", downloadCsv);
elements.printButton.addEventListener("click", () => window.print());
window.addEventListener("waterdashboard:pagechange", renderDashboard);

elements.resetButton.addEventListener("click", () => {
  if (!window.confirm("Восстановить исходные учебные данные за 30 дней? Текущие записи будут заменены.")) {
    return;
  }
  elements.resetButton.disabled = true;
  resetDayForm();
  setError("");
  highlightedDate = null;
  window.clearTimeout(highlightTimer);
  try {
    persistRecords(demoRows);
    showToast("Учебные данные восстановлены в этом браузере.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    elements.resetButton.disabled = false;
  }
});

initAnalystNote();
loadData();