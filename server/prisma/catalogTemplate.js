/**
 * Каталог товаров Senergy — источник данных для seed и расчёта КП.
 */

/** @type {import('./catalogTemplate.js').CatalogProduct[]} */
export const CATALOG_TEMPLATE = [
  { sku: 'LR7-72HVD-645M', name: 'Longi Hi-Mo X10 645Вт', category: 'Панели', price: 75000, kitCategory: 'PANEL', powerW: 645, qty: 80, minStock: 20 },
  { sku: 'LR8-66HVD-650M', name: 'LONGI Hi-Mo X10 LR8-66HVD-650M', category: 'Панели', price: 70000, kitCategory: 'PANEL', powerW: 650, qty: 120, minStock: 20 },
  { sku: 'DEYE-10-P1', name: 'Deye 10 kW P1', category: 'Инверторы', price: 435000, kitCategory: 'INVERTER', capacityKw: 10, description: 'on-grid', qty: 8, minStock: 2 },
  { sku: 'DEYE-5-P1', name: 'Deye 5 kW P1', category: 'Инверторы', price: 262500, kitCategory: 'INVERTER', capacityKw: 5, description: 'on-grid', qty: 12, minStock: 2 },
  { sku: 'DEYE-LV10-1P', name: 'Deye LV10 1-фазный', category: 'Инверторы', price: 1200000, kitCategory: 'INVERTER', capacityKw: 10, description: 'hybrid', qty: 4, minStock: 1 },
  { sku: 'DYNESS-5.12', name: 'Dyness 5,12 кВт·ч', category: 'АКБ', price: 500000, kitCategory: 'BATTERY', capacityKwh: 5.12, qty: 10, minStock: 2 },
  { sku: 'MOUNT-KIT', name: 'Опорная конструкция (за 1 панель)', category: 'Монтаж', price: 12000, kitCategory: 'MOUNTING', qty: 999, minStock: 0 },
  { sku: 'COMM-STD', name: 'Пусконаладка', category: 'Услуги', price: 0, kitCategory: 'COMMISSIONING', qty: 999, minStock: 0 },
  { sku: 'CABLE-SET', name: 'Кабельный комплект (% от оборудования)', category: 'Кабели', price: 0, kitCategory: 'CABLE', qty: 30, minStock: 0 },
];

export const DEFAULT_PANEL_SKU = 'LR8-66HVD-650M';
export const DEFAULT_BATTERY_SKU = 'DYNESS-5.12';

export function normalizeCatalogProduct(raw) {
  const purchasePrice = raw.purchasePrice ?? Math.round(raw.price * 0.85);
  const qty = raw.qty ?? 10;
  const minStock = raw.minStock ?? 0;
  const { powerW, capacityKw, capacityKwh, description, ...rest } = raw;
  return {
    ...rest,
    purchasePrice,
    qty,
    minStock,
    powerW: powerW ?? null,
    capacityKw: capacityKw ?? null,
    capacityKwh: capacityKwh ?? null,
    description: description ?? null,
  };
}

export function getCatalogProducts() {
  return CATALOG_TEMPLATE.map(normalizeCatalogProduct);
}
