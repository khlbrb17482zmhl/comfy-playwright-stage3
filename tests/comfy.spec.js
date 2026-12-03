const { test, expect } = require('@playwright/test');
const {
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
} = require('./shop');

test('C01 Пошук показує точну модель у підказках', async ({ page }) => {
  await openCatalog(page);
  await expect(modelSuggestion(page)).toHaveCount(0);

  await searchField(page).fill(data.model);
  await expect(modelSuggestion(page)).toBeVisible();
});

test('C02 Після очищення запиту зникає підказка точної моделі', async ({ page }) => {
  await openCatalog(page);
  const search = searchField(page);
  const suggestion = modelSuggestion(page);

  await search.fill(data.model);
  await expect(suggestion).toBeVisible();

  await search.clear();
  await expect(search).toHaveValue('');
  await expect(suggestion).toHaveCount(0);
  await expect(page).toHaveURL(function (url) {
    return url.pathname === data.catalog;
  });
});

test('C03 Фільтр за брендом Samsung', async ({ page }) => {
  await openCatalog(page);
  await filterByBrand(page, data.brand);

  const titles = page.locator('.products-catalog .product-tile-title__name:visible');
  await expect(async function () {
    const names = await titles.allTextContents();
    expect(names.length, 'У видачі має бути щонайменше три товари').toBeGreaterThanOrEqual(3);
    for (const name of names) {
      expect(name.toLowerCase()).toContain(data.brand.toLowerCase());
    }
  }).toPass({ timeout: 15_000 });
});

test('C04 Ціни за зростанням', async ({ page }) => {
  await openCatalog(page);
  const sort = page.locator('.category-sort__title');
  await sort.click();
  await page.getByText('Від дешевих до дорогих', { exact: true }).click();

  await expect(page).toHaveURL(function (url) {
    return url.searchParams.get('order') === 'price' && url.searchParams.get('dir') === 'asc';
  });
  await expect(sort).toHaveText('Від дешевих до дорогих');

  await expect(async function () {
    const prices = await catalogPrices(page);
    expect(firstPriceDecrease(prices), 'Перша пара цін, що порушує порядок').toBe('');
  }).toPass({ timeout: 15_000 });
});

test('C05 Діапазон цін у каталозі', async ({ page }) => {
  await openCatalog(page);
  const min = page.locator('.price-filter__input').getByRole('textbox', { name: 'від', exact: true });
  const max = page.locator('.price-filter__input').getByRole('textbox', { name: 'до', exact: true });

  await min.fill(String(data.minPrice));
  await min.press('Tab');
  await expect(page).toHaveURL(function (url) {
    return url.pathname.includes('/price_from__' + data.minPrice + '__');
  });

  await max.fill(String(data.maxPrice));
  await max.press('Tab');

  const expectedFilter = '/price_from__' + data.minPrice + '__price_to__' + data.maxPrice + '/';
  await expect(page).toHaveURL(function (url) {
    return url.pathname.endsWith(expectedFilter);
  });

  await expect(async function () {
    const prices = await catalogPrices(page);
    for (const price of prices) {
      expect(price).toBeGreaterThanOrEqual(data.minPrice);
      expect(price).toBeLessThanOrEqual(data.maxPrice);
    }
  }).toPass({ timeout: 15_000 });
});

test('C06 У картці каталогу є модель, ціна та можливість купити', async ({ page }) => {
  await openCatalog(page);
  await filterByBrand(page, data.brand);

  const tile = monitorTile(page);
  await expect(tile.locator('.product-tile-title__name')).toContainText(data.model);
  await expect(tile.getByRole('button', { name: 'Купити: ' + data.productName, exact: true })).toBeEnabled();

  const priceText = await tile.locator('.product-tile-price__current').innerText();
  expect(priceAsNumber(priceText)).toBeGreaterThan(0);
});

test('C07 Доступний монітор додається до гостьового кошика', async ({ page }, testInfo) => {
  await openCatalog(page);
  await filterByBrand(page, data.brand);

  const priceText = await monitorTile(page).locator('.product-tile-price__current').innerText();
  const preview = await addMonitor(page);

  await expect(preview.getByText(data.productName, { exact: true })).toBeVisible();
  await expect(preview.getByText('Код: ' + data.productCode, { exact: true })).toBeVisible();
  await expect(preview.getByText(normalizeSpaces(priceText), { exact: true })).toBeVisible();
  await expect(preview.locator('.minicart-qty__inpt')).toHaveValue('1');
  await expect(preview.getByRole('button', { name: 'Перейти до кошику' })).toBeVisible();

  await testInfo.attach('Товар додано до кошика', {
    body: await preview.screenshot(),
    contentType: 'image/png',
  });
});

test('C08 Неіснуючий запит у пошуку показує порожній результат', async ({ page }) => {
  await openCatalog(page);
  await searchField(page).fill(data.missingModel);

  const results = page.locator('header .header-search-result');
  await expect(results.getByText('По запиту «' + data.missingModel + '» немає результатів')).toBeVisible();
  await expect(page.locator('header .product-tile-title__name:visible')).toHaveCount(0);
});

test('C09 Кількість товару в кошику змінюється в межах мінімуму 1', async ({ page }) => {
  await openCatalog(page);
  await filterByBrand(page, data.brand);
  const preview = await addMonitor(page);

  const quantity = preview.locator('.minicart-qty__inpt');
  const minusButton = preview.locator('.minicart-qty__btn-qty._down');
  const plusButton = preview.locator('.minicart-qty__btn-qty._up');

  // Нижня межа кількості — 1: кнопка зменшення заблокована
  await expect(quantity).toHaveValue('1');
  await expect(minusButton).toBeDisabled();

  // Збільшуємо до 2: кнопка зменшення стає активною
  await plusButton.click();
  await expect(quantity).toHaveValue('2');
  await expect(minusButton).toBeEnabled();

  // Повертаємо до 1: кнопка зменшення знову блокується
  await minusButton.click();
  await expect(quantity).toHaveValue('1');
  await expect(minusButton).toBeDisabled();
});
