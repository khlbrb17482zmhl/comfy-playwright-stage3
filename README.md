# Playwright Stage 3 · COMFY

Автоматизовані регресійні тести для гостьового покупця в категорії «Монітори» інтернет-магазину COMFY. Написано на JavaScript (Playwright); кожен тест запускається в ізольованому гостьовому сеансі Google Chrome.

## Вимоги та запуск (Windows)

Потрібні **Node.js 22+** і **Google Chrome**.

```powershell
git clone https://github.com/khlbrb17482zmhl/comfy-playwright-stage3.git
cd comfy-playwright-stage3
npm ci
npm test -- --headed
npm run report
```

Збережений HTML-звіт із трасою падіння `C04` та скриншотом `C07` також доступний в [архіві релізу v1.0](https://github.com/khlbrb17482zmhl/comfy-playwright-stage3/releases/tag/v1.0) (`npm ci && npm run report` після розпакування).

### Команди

- `npm test -- --headed` — запуск усіх 9 регресійних тестів у Chrome з оновленням HTML/JSON-звіту.
- `npm test -- --headed -g C07` — запуск окремого сценарію додавання монітора до кошика.
- `npm test -- --headed --trace on` — запуск із записом трас для всіх тестів (у конфігу за замовчуванням `retain-on-failure`).
- `npm test -- --debug -g C07` — покрокове налагодження в Playwright Inspector.
- `npm run practice` — запуск локальної вправи з JavaScript без браузера.
- `npm run practice:login` — запуск локальної вправи з авторизації, `sessionStorage` та виходу.

## Структура проєкту

- [tests/comfy.spec.js](tests/comfy.spec.js) — 9 регресійних сценаріїв COMFY (`C01–C09`)
- [tests/shop.js](tests/shop.js) — спільні хелпери та централізовані тестові дані
- [practice/javascript.js](practice/javascript.js) — базова вправа з JavaScript
- [practice/login.html](practice/login.html) · [practice/login.spec.js](practice/login.spec.js) — локальна вправа з входу, збереження сесії та виходу
- [docs/SCENARIOS.md](docs/SCENARIOS.md) — опис сценаріїв, пріоритетів і доцільності автоматизації
- [docs/RESULTS.md](docs/RESULTS.md) — результати живого прогону, розбір `C04` і скриншоти
- [docs/RECOMMENDATIONS.md](docs/RECOMMENDATIONS.md) — рекомендації з підтримки та подальшої автоматизації
- [docs/CRITERIA.md](docs/CRITERIA.md) — покриття пунктів Stage 3

## Межі покриття

Тестування на публічному COMFY завершується в гостьовому мінікошику (без створення реальних замовлень і оплат). Авторизацію та роботу із сесією (`sessionStorage`) винесено в окрему локальну вправу `practice/login.spec.js`, оскільки вхід на COMFY вимагає реальний акаунт.
