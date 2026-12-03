const { test, expect } = require('@playwright/test');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

test('Вправа: неправильний пароль, вхід, збереження сесії та вихід', async ({ page }) => {
  const url = pathToFileURL(join(__dirname, 'login.html'));
  await page.goto(url.href);

  const userInput = page.getByLabel('Користувач');
  const passwordInput = page.getByLabel('Пароль');
  const loginButton = page.getByRole('button', { name: 'Увійти' });
  const errorAlert = page.getByRole('alert');
  const accountHeading = page.getByRole('heading', { name: 'Особистий кабінет' });

  // 1. Негативна перевірка: неправильний пароль показує помилку
  await userInput.fill('student');
  await passwordInput.fill('wrong');
  await loginButton.click();
  await expect(errorAlert).toBeVisible();
  await expect(accountHeading).toBeHidden();

  // 2. Позитивний вхід: помилка зникає, відкривається кабінет
  await passwordInput.fill('practice');
  await loginButton.click();
  await expect(errorAlert).toBeHidden();
  await expect(accountHeading).toBeVisible();
  await expect(page.getByText('Вітаємо, student')).toBeVisible();

  // 3. Перевірка сесії: після перезавантаження користувач залишається в кабінеті
  await page.reload();
  await expect(accountHeading).toBeVisible();

  // 4. Вихід: сесія очищується, форма входу знову видима й порожня
  await page.getByRole('button', { name: 'Вийти' }).click();
  await expect(accountHeading).toBeHidden();
  await expect(userInput).toBeVisible();
  await expect(userInput).toHaveValue('');

  await page.reload();
  await expect(userInput).toBeVisible();
  await expect(accountHeading).toBeHidden();
});
