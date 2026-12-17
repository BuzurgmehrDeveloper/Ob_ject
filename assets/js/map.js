const mapElements = {
  container: document.querySelector("#dushanbe-map"),
  error: document.querySelector("#map-error"),
  sensorList: document.querySelector("#map-sensor-list"),
  sensorTotal: document.querySelector("#map-sensor-total"),
  workingCount: document.querySelector("#map-working-count"),
  faultCount: document.querySelector("#map-fault-count"),
  uninstalledCount: document.querySelector("#map-uninstalled-count"),
  leakCount: document.querySelector("#map-leak-count"),
  saveStatus: document.querySelector("#map-save-status")
};

const sensorStatusLabels = {
  working: "Работает",
  fault: "Неисправен",
  uninstalled: "Не установлен"
};
const sensorStorageKey = "water-monitoring-sensor-status-v1";
const districts = [
  {
    id: "sino",
    shortName: "СИНО",
    name: "Абӯалӣ Ибни Сино (Сино)",
    center: [38.545, 68.81],
    color: "#398db7"
  },
  {
    id: "firdavsi",
    shortName: "ФИРДАВСИ",
    name: "Фирдавсӣ (Фирдавси)",
    center: [38.535, 68.77],
    color: "#8474c1"
  },
  {
    id: "ismail-somoni",
    shortName: "ИСМОИЛИ СОМОНӢ",
    name: "Исмоили Сомонӣ",
    center: [38.575, 68.8],
    color: "#2e9a85"
  },
  {
    id: "shahmansur",
    shortName: "ШОҲМАНСУР",
    name: "Шоҳмансур",
    center: [38.56, 68.774],
    color: "#d39445"
  }
];
const sensors = [
  { id: "S-01", districtId: "sino", position: [38.55, 68.816], status: "working" },
  { id: "S-02", districtId: "sino", position: [38.54, 68.804], status: "fault" },
  { id: "F-01", districtId: "firdavsi", position: [38.529, 68.766], status: "working" },
  { id: "F-02", districtId: "firdavsi", position: [38.541, 68.778], status: "uninstalled" },
  { id: "IS-01", districtId: "ismail-somoni", position: [38.582, 68.804], status: "working" },
  { id: "IS-02", districtId: "ismail-somoni", position: [38.569, 68.796], status: "working" },
  { id: "SH-01", districtId: "shahmansur", position: [38.561, 68.782], status: "fault" },
  { id: "SH-02", districtId: "shahmansur", position: [38.554, 68.769], status: "working" }
];
const leakReports = [
  {
    districtId: "sino",
    position: [38.548, 68.808],
    description: "Демонстрационное сообщение: возможна утечка у колодца."
  },
  {
    districtId: "firdavsi",
    position: [38.532, 68.773],
    description: "Демонстрационное сообщение: требуется осмотр участка сети."
  },
  {
    districtId: "shahmansur",
    position: [38.562, 68.771],
    description: "Демонстрационное сообщение: проверить давление и соединения."
  }
];

let dushanbeMap;
let sensorStatuses = loadSensorStatuses();
const sensorMarkers = new Map();

function districtFor(sensor) {
  return districts.find((district) => district.id === sensor.districtId);
}

function setMapError(message) {
  mapElements.error.textContent = message;
  mapElements.error.hidden = !message;
}

function setMapSaveStatus(message, isError = false) {
  mapElements.saveStatus.textContent = message;
  mapElements.saveStatus.classList.toggle("is-error", isError);
}

function loadSensorStatuses() {
  const defaults = Object.fromEntries(sensors.map((sensor) => [sensor.id, sensor.status]));
  try {
    const stored = localStorage.getItem(sensorStorageKey);
    if (stored === null) return defaults;
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Список статусов датчиков имеет неверный формат.");
    }
    for (const sensor of sensors) {
      if (Object.hasOwn(sensorStatusLabels, parsed[sensor.id])) {
        defaults[sensor.id] = parsed[sensor.id];
      }
    }
    return defaults;
  } catch (error) {
    window.setTimeout(() => {
      setMapSaveStatus(`Не удалось прочитать сохранённые статусы: ${error.message}`, true);
    }, 0);
    return defaults;
  }
}

function persistSensorStatuses() {
  try {
    localStorage.setItem(sensorStorageKey, JSON.stringify(sensorStatuses));
    setMapSaveStatus("Статусы датчиков сохранены в этом браузере.");
  } catch (error) {
    setMapSaveStatus(`Не удалось сохранить статусы: ${error.message}`, true);
  }
}

function sensorIcon(status, id) {
  return L.divIcon({
    className: "sensor-marker-host",
    html: `<span class="sensor-marker sensor-marker--${status}" aria-hidden="true">${id.split("-").at(-1)}</span>`,
    iconSize: [25, 25],
    iconAnchor: [12, 12]
  });
}

function sensorPopup(sensor) {
  const district = districtFor(sensor);
  const content = document.createElement("div");
  const title = document.createElement("div");
  title.className = "map-popup-title";
  title.textContent = `Датчик ${sensor.id}`;
  const districtName = document.createElement("div");
  districtName.className = "map-popup-district";
  districtName.textContent = district.name;
  const label = document.createElement("label");
  label.className = "map-popup-status";
  label.textContent = "Состояние";
  const select = document.createElement("select");
  select.setAttribute("aria-label", `Состояние датчика ${sensor.id}`);
  for (const [status, statusLabel] of Object.entries(sensorStatusLabels)) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = statusLabel;
    option.selected = sensorStatuses[sensor.id] === status;
    select.append(option);
  }
  select.addEventListener("change", () => updateSensorStatus(sensor.id, select.value));
  label.append(select);
  content.append(title, districtName, label);
  return content;
}

function updateSensorStatus(sensorId, status) {
  if (!Object.hasOwn(sensorStatusLabels, status) || !sensors.some((sensor) => sensor.id === sensorId)) {
    setMapSaveStatus("Не удалось изменить состояние: неизвестный датчик или статус.", true);
    return;
  }
  sensorStatuses[sensorId] = status;
  const sensor = sensors.find((item) => item.id === sensorId);
  sensorMarkers.get(sensorId)?.setIcon(sensorIcon(status, sensor.id));
  renderSensorList();
  renderSensorCounts();
  persistSensorStatuses();
}

function focusSensor(sensorId) {
  const marker = sensorMarkers.get(sensorId);
  if (!marker) return;
  dushanbeMap.flyTo(marker.getLatLng(), 16, { duration: 0.55 });
  marker.openPopup();
}

function renderSensorList() {
  mapElements.sensorList.replaceChildren();
  for (const sensor of sensors) {
    const district = districtFor(sensor);
    const row = document.createElement("div");
    row.className = "sensor-row";

    const place = document.createElement("button");
    place.className = "sensor-row-place sensor-row-main";
    place.type = "button";
    place.setAttribute("aria-label", `Показать датчик ${sensor.id} на карте`);
    const title = document.createElement("strong");
    title.textContent = `Колодец ${sensor.id}`;
    const location = document.createElement("span");
    location.textContent = district.name;
    place.append(title, location);
    place.addEventListener("click", () => focusSensor(sensor.id));

    const select = document.createElement("select");
    select.setAttribute("aria-label", `Состояние датчика ${sensor.id}`);
    for (const [status, label] of Object.entries(sensorStatusLabels)) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = label;
      option.selected = sensorStatuses[sensor.id] === status;
      select.append(option);
    }
    select.addEventListener("change", () => updateSensorStatus(sensor.id, select.value));

    row.append(place, select);
    mapElements.sensorList.append(row);
  }
}

function renderSensorCounts() {
  const counts = { working: 0, fault: 0, uninstalled: 0 };
  for (const sensor of sensors) counts[sensorStatuses[sensor.id]] += 1;
  mapElements.workingCount.textContent = counts.working;
  mapElements.faultCount.textContent = counts.fault;
  mapElements.uninstalledCount.textContent = counts.uninstalled;
  mapElements.sensorTotal.textContent = sensors.length;
  mapElements.leakCount.textContent = leakReports.length;
}

function addDistrictLayers() {
  for (const district of districts) {
    L.circle(district.center, {
      radius: 900,
      color: district.color,
      weight: 1.5,
      opacity: 0.7,
      fillColor: district.color,
      fillOpacity: 0.08
    }).addTo(dushanbeMap);

    L.marker(district.center, {
      interactive: false,
      icon: L.divIcon({
        className: "district-label-host",
        html: `<span class="district-label">${district.shortName}</span>`,
        iconSize: [116, 22],
        iconAnchor: [58, 11]
      })
    }).addTo(dushanbeMap);
  }

  for (const report of leakReports) {
    const district = districts.find((item) => item.id === report.districtId);
    L.marker(report.position, {
      icon: L.divIcon({
        className: "leak-marker-host",
        html: '<span class="leak-marker" aria-hidden="true"></span>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      })
    })
      .bindPopup(`<div class="map-popup-title">Возможная утечка · ${district.shortName}</div><div class="map-popup-district">${report.description}</div>`)
      .addTo(dushanbeMap);
  }
}

function addSensorMarkers() {
  for (const sensor of sensors) {
    const marker = L.marker(sensor.position, {
      icon: sensorIcon(sensorStatuses[sensor.id], sensor.id),
      title: `Датчик ${sensor.id} · ${districtFor(sensor).name}`
    });
    marker.bindPopup(sensorPopup(sensor), { minWidth: 165 });
    marker.addTo(dushanbeMap);
    sensorMarkers.set(sensor.id, marker);
  }
}

function initializeMap() {
  if (document.documentElement.dataset.page !== "map") return;
  if (!globalThis.L) {
    setMapError("Не удалось загрузить библиотеку карты. Проверьте подключение к интернету и обновите страницу.");
    return;
  }

  if (!dushanbeMap) {
    try {
      dushanbeMap = L.map(mapElements.container, { scrollWheelZoom: false }).setView([38.56, 68.79], 13);
      const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
      }).addTo(dushanbeMap);
      tiles.on("tileerror", () => {
        setMapError("Не удалось загрузить подложку карты. Проверьте подключение к интернету.");
      });
      tiles.on("tileload", () => setMapError(""));
      L.control.scale({ imperial: false }).addTo(dushanbeMap);
      addDistrictLayers();
      addSensorMarkers();
      renderSensorList();
      renderSensorCounts();
    } catch (error) {
      setMapError(`Не удалось открыть карту: ${error.message}`);
      return;
    }
  }

  window.setTimeout(() => dushanbeMap.invalidateSize(), 100);
}

window.addEventListener("waterdashboard:pagechange", initializeMap);
initializeMap();
