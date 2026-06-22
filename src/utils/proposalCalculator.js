import { products } from '../data/catalogData';

const SYSTEM_LABELS = {
  grid: 'Сетевая СЭС',
  hybrid: 'Гибридная СЭС',
  autonomous: 'Автономная СЭС',
};

const LOCATION_LABELS = {
  roof: 'На крыше',
  ground: 'На земле',
};

export const SYSTEM_TYPES = [
  { id: 'grid', label: 'Сетевая' },
  { id: 'hybrid', label: 'Гибридная' },
  { id: 'autonomous', label: 'Автономная' },
];

export const LOCATIONS = [
  { id: 'roof', label: 'На крыше' },
  { id: 'ground', label: 'На земле' },
];

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

function pickPanel() {
  return products.find((p) => p.id === 'longi-645') || products.find((p) => p.category === 'panels');
}

function pickInverter(systemType, dcPowerKw) {
  const category = systemType === 'grid' ? 'grid-inverters' : 'hybrid-inverters';
  const inverters = products
    .filter((p) => p.category === category && p.powerKw)
    .sort((a, b) => a.powerKw - b.powerKw);

  if (!inverters.length) return null;

  const single = inverters.find((inv) => inv.powerKw >= dcPowerKw) || inverters[inverters.length - 1];
  if (single.powerKw >= dcPowerKw) {
    return { product: single, quantity: 1 };
  }

  const largest = inverters[inverters.length - 1];
  const quantity = Math.ceil(dcPowerKw / largest.powerKw);
  return { product: largest, quantity };
}

function calcBatteryCount(systemType, dcPowerKw) {
  if (systemType === 'grid') return 0;
  const moduleKwh = 3.55;
  const targetKwh = systemType === 'autonomous' ? dcPowerKw * 3 : dcPowerKw * 1.5;
  return Math.max(systemType === 'autonomous' ? 4 : 2, Math.ceil(targetKwh / moduleKwh));
}

function createLine(product, quantity, note = '') {
  return {
    id: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId: product.id,
    name: product.name,
    model: product.model,
    unit: product.unit || 'шт',
    quantity,
    unitPrice: product.priceFrom,
    note,
  };
}

export function lineTotal(line) {
  return line.quantity * line.unitPrice;
}

export function calcProposalTotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

export function calculateProposal({ powerKw, systemType, location }) {
  const kw = Number(powerKw);
  if (!kw || kw <= 0) {
    throw new Error('Укажите мощность СЭС больше 0');
  }

  const panel = pickPanel();
  if (!panel?.powerWatts) {
    throw new Error('В каталоге нет панелей с указанной мощностью');
  }

  const panelCount = Math.ceil((kw * 1000) / panel.powerWatts);
  const dcPowerKw = Number(((panelCount * panel.powerWatts) / 1000).toFixed(2));

  const lines = [];
  lines.push(createLine(panel, panelCount, `${panel.powerWatts} Вт × ${panelCount} шт = ${dcPowerKw} кВт DC`));

  const inverterPick = pickInverter(systemType, dcPowerKw);
  if (inverterPick) {
    lines.push(
      createLine(
        inverterPick.product,
        inverterPick.quantity,
        `${inverterPick.product.powerKw} кВт AC`
      )
    );
  }

  const batteryCount = calcBatteryCount(systemType, dcPowerKw);
  if (batteryCount > 0) {
    const battery = products.find((p) => p.id === 'pylontech-us3000c');
    if (battery) {
      lines.push(
        createLine(
          battery,
          batteryCount,
          `≈ ${(batteryCount * 3.55).toFixed(1)} кВт·ч суммарно`
        )
      );
    }
  }

  const mountMultiplier = location === 'ground' ? 1.25 : 1;
  const railCount = Math.ceil((panelCount / 2) * mountMultiplier);
  const bracketKits = Math.ceil(panelCount / 4);

  const rail = products.find((p) => p.id === 'mount-rail');
  const bracket = products.find((p) => p.id === 'mount-bracket');
  const locationNote = LOCATION_LABELS[location] || '';

  if (rail) {
    lines.push(createLine(rail, railCount, `${locationNote}, рейки 4.2 м`));
  }
  if (bracket) {
    lines.push(createLine(bracket, bracketKits, `${locationNote}, крепление панелей`));
  }

  const cable = products.find((p) => p.id === 'cable-dc-6');
  const connectors = products.find((p) => p.id === 'mc4-connectors');
  const cableRolls = Math.max(1, Math.ceil((panelCount * 8) / 100));
  const connectorPairs = panelCount * 2;

  if (cable) {
    lines.push(createLine(cable, cableRolls, `≈ ${panelCount * 8} м DC-кабеля`));
  }
  if (connectors) {
    lines.push(createLine(connectors, connectorPairs, 'MC4 пары на строки'));
  }

  return {
    meta: {
      requestedPowerKw: kw,
      dcPowerKw,
      panelCount,
      systemType,
      systemLabel: SYSTEM_LABELS[systemType],
      location,
      locationLabel: LOCATION_LABELS[location],
      generatedAt: new Date().toISOString(),
    },
    lines,
    total: calcProposalTotal(lines),
  };
}

export function replaceLineProduct(line, productId) {
  const product = getProductById(productId);
  if (!product) return line;
  return {
    ...line,
    productId: product.id,
    name: product.name,
    model: product.model,
    unit: product.unit || 'шт',
    unitPrice: product.priceFrom,
  };
}
