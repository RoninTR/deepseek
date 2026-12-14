import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

// ---------- Epic ücretsiz oyunları ----------
async function fetchEpicFreeGames() {
  try {
    const res = await fetch(
      'https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=tr-TR&country=TR&allowCountries=TR'
    );
    const data = await res.json();
    const elements = data?.data?.Catalog?.searchStore?.elements || [];

    return elements
      .filter((el) => el.promotions?.promotionalOffers?.length > 0)
      .map((el) => ({
        title: el.title,
        description: el.description,
        image: el.keyImages?.find((i) => i.type === 'Thumbnail')?.url || '',
        storeUrl: `https://store.epicgames.com/tr/p/${el.productSlug || el.urlSlug || ''}`,
        startDate: el.promotions?.promotionalOffers?.[0]?.promotionalOffers?.[0]?.startDate,
        endDate: el.promotions?.promotionalOffers?.[0]?.promotionalOffers?.[0]?.endDate,
        platform: 'Epic Games',
      }));
  } catch (e) {
    console.error('Epic hata:', e.message);
    return [];
  }
}

// ---------- CheapShark indirimleri ----------
async function fetchDeals() {
  try {
    const res = await fetch(
      'https://www.cheapshark.com/api/1.0/deals?pageSize=60&sortBy=Savings&desc=1'
    );
    const deals = await res.json();
    return deals.map((d) => ({
      title: d.title,
      storeID: d.storeID,
      salePrice: d.salePrice,
      normalPrice: d.normalPrice,
      savings: Math.round(parseFloat(d.savings)),
      dealUrl: `https://www.cheapshark.com/redirect?dealID=${d.dealID}`,
      rating: d.rating,
      platform: mapStoreId(d.storeID),
    }));
  } catch (e) {
    console.error('CheapShark hata:', e.message);
    return [];
  }
}

function mapStoreId(id) {
  const map = {
    1: 'Steam', 2: 'GamersGate', 3: 'GreenManGaming',
    7: 'GOG', 8: 'Origin', 11: 'Humble Store',
    13: 'Uplay', 15: 'Fanatical', 25: 'Epic Games Store',
  };
  return map[id] || `Mağaza #${id}`;
}

// ---------- Öneri üret ----------
function buildRecommendations(freeGames, deals) {
  // Basit öneri: en yüksek indirimli + en yüksek puanlı oyunlar
  const topDeals = [...deals]
    .sort((a, b) => b.savings - a.savings)
    .slice(0, 10)
    .map((d) => ({ ...d, reason: `%${d.savings} indirim` }));

  return {
    topDeals,
    freeHighlights: freeGames.slice(0, 5),
    generatedAt: new Date().toISOString(),
  };
}

// ---------- Ana çalıştırma ----------
async function main() {
  console.log('Veriler çekiliyor...');
  const [freeGames, deals] = await Promise.all([
    fetchEpicFreeGames(),
    fetchDeals(),
  ]);

  fs.writeFileSync(
    path.join(DATA_DIR, 'free-games.json'),
    JSON.stringify({ games: freeGames, updatedAt: new Date().toISOString() }, null, 2)
  );
  fs.writeFileSync(
    path.join(DATA_DIR, 'deals.json'),
    JSON.stringify({ deals, updatedAt: new Date().toISOString() }, null, 2)
  );
  fs.writeFileSync(
    path.join(DATA_DIR, 'recommendations.json'),
    JSON.stringify(buildRecommendations(freeGames, deals), null, 2)
  );

  console.log(`✓ ${freeGames.length} ücretsiz oyun, ${deals.length} indirim kaydedildi.`);
}

main();
