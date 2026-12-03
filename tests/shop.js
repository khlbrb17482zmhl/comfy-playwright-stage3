const { expect } = require('@playwright/test');

// Спільні тестові дані в одному місці: якщо товар зникне, змінюємо лише тут
const data = {
  catalog: '/ua/monitor/',
  brand: 'Samsung',
  model: 'LS27FG500EIXUA',
  missingModel: 'ZZZZZ99999NOMODEL',
  productName: 'Монітор ігровий Samsung Odyssey G5 (LS27FG500EIXUA)',
  productCode: '3674543',
  minPrice: 3000,
  maxPrice: 8000,
};

async function openCatalog(page) {
  await page.goto(data.catalog, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1, name: 'Монітори' })).toBeVisible();
  await expect(page.locator('.product-tile-title__name').first()).toBeVisible();
}

function searchField(page) {
  return page.locator('input.head-sf__input:visible');
}

// Шукаємо точну назву саме в посиланні заголовка підказки (незалежно від акційних бейджів і уцінки)
function modelSuggestion(page) {
  return page.locator('header a.product-tile-title__name').getByText(data.productName, { exact: true });
}

async function filterByBrand(page, brand) {
  await page.locator('a[title="Монітори ' + brand + '"]').click();
  const expectedPart = 'brand__' + brand.toLowerCase();
  await expect(page).toHaveURL(function (url) {
    return url.pathname.includes(expectedPart);
  });
}

function monitorTile(page) {
  const buyButton = page.getByRole('button', { name: 'Купити: ' + data.productName, exact: true });
  return page.locator('.products-catalog .product-tile-catalog').filter({ has: buyButton });
}

// Замінюємо переноси рядків і зайві пробіли на один пробіл для точного порівняння тексту
function normalizeSpaces(text) {
  return text.trim().replace(/\s+/g, ' ');
}

// Залишаємо лише цифри з рядка ціни (наприклад "10 399 ₴" -> 10399)
function priceAsNumber(text) {
  const digits = text.replace(/[^0-9]/g, '');
  expect(digits, 'Ціна має містити цифри: ' + text).not.toBe('');
  return Number(digits);
}

// Читаємо всі видимі ціни за один раз і одразу перевіряємо, що видача не порожня
async function catalogPrices(page) {
  const locator = page.locator('.products-catalog .product-tile-price__current:visible');
  const texts = await locator.allTextContents();
  expect(texts.length, 'У видачі має бути щонайменше три ціни').toBeGreaterThanOrEqual(3);

  const numbers = [];
  for (const text of texts) {
    numbers.push(priceAsNumber(text));
  }
  return numbers;
}

function firstPriceDecrease(prices) {
  for (let index = 1; index < prices.length; index++) {
    if (prices[index] < prices[index - 1]) {
      return prices[index - 1] + ' грн → ' + prices[index] + ' грн';
    }
  }
  return '';
}

async function addMonitor(page) {
  const tile = monitorTile(page);
  await expect(tile).toBeVisible();
  await tile.getByRole('button', { name: 'Купити: ' + data.productName, exact: true }).click();

  const preview = page.locator('.minicart__body');
  await expect(preview.getByText('Товар додано до кошика', { exact: true })).toBeVisible();
  return preview;
}

module.exports = {
  data,
  openCatalog,
  searchField,
  modelSuggestion,
  filterByBrand,
  monitorTile,
  normalizeSpaces,
  priceAsNumber,
  catalogPrices,
  firstPriceDecrease,
  addMonitor,
};
