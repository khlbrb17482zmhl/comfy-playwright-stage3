// Перевірка порядку цін у каталозі (базова вправа з JavaScript)

function pricesAreSorted(prices) {
  for (let index = 1; index < prices.length; index++) {
    if (prices[index] < prices[index - 1]) {
      return false;
    }
  }
  return true;
}

async function checkCatalog(catalog) {
  if (catalog.prices.length === 0) {
    throw new Error('У каталозі немає цін для перевірки');
  }
  return pricesAreSorted(catalog.prices);
}

async function main() {
  const catalog = {
    category: 'Монітори',
    prices: [3200, 4100, 4100],
  };

  let statusText = '';

  try {
    const sorted = await checkCatalog(catalog);
    statusText = catalog.category + ': ціни впорядковані — ' + sorted;
    console.log(statusText);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();
