import { useState, useEffect } from 'react';

const BASE = '/deepseek/data';

export default function App() {
  const [tab, setTab] = useState('free');
  const [freeGames, setFreeGames] = useState([]);
  const [deals, setDeals] = useState([]);
  const [recs, setRecs] = useState(null);

  useEffect(() => {
    fetch(`${BASE}/free-games.json`).then(r => r.json()).then(d => setFreeGames(d.games || [])).catch(() => {});
    fetch(`${BASE}/deals.json`).then(r => r.json()).then(d => setDeals(d.deals || [])).catch(() => {});
    fetch(`${BASE}/recommendations.json`).then(r => r.json()).then(d => setRecs(d)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="bg-slate-800 p-4 flex gap-6 items-center">
        <h1 className="text-xl font-bold">🎮 Game Hunter</h1>
        <nav className="flex gap-4">
          <button onClick={() => setTab('free')} className={tab === 'free' ? 'text-blue-400 font-bold' : 'text-gray-300'}>Ücretsiz Oyunlar</button>
          <button onClick={() => setTab('deals')} className={tab === 'deals' ? 'text-blue-400 font-bold' : 'text-gray-300'}>İndirimler</button>
          <button onClick={() => setTab('recs')} className={tab === 'recs' ? 'text-blue-400 font-bold' : 'text-gray-300'}>Öneriler</button>
        </nav>
      </header>

      <main className="p-6">
        {tab === 'free' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Epic Ücretsiz Oyunları</h2>
            {freeGames.length === 0 && <p className="text-gray-400">Veri yükleniyor veya şu an ücretsiz oyun yok...</p>}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {freeGames.map((g, i) => (
                <div key={i} className="bg-slate-800 rounded-lg overflow-hidden">
                  {g.image && <img src={g.image} alt={g.title} className="w-full h-44 object-cover" />}
                  <div className="p-4">
                    <h3 className="font-bold">{g.title}</h3>
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">{g.description}</p>
                    <a href={g.storeUrl} target="_blank" rel="noreferrer" className="inline-block mt-3 text-blue-400 text-sm">Epic'te Aç →</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'deals' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">İndirimler</h2>
            {deals.length === 0 && <p className="text-gray-400">İndirim verisi yükleniyor...</p>}
            <div className="space-y-3">
              {deals.map((d, i) => (
                <div key={i} className="bg-slate-800 rounded p-4 flex justify-between items-center">
                  <div>
                    <span className="font-bold">{d.title}</span>
                    <span className="ml-2 text-xs text-gray-400">{d.platform}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold">-{d.savings}%</div>
                    <div className="text-sm text-gray-400">${d.salePrice} <span className="line-through">${d.normalPrice}</span></div>
                  </div>
                  <a href={d.dealUrl} target="_blank" rel="noreferrer" className="ml-4 text-blue-400 text-sm">Aç →</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'recs' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Öneriler</h2>
            {!recs ? <p className="text-gray-400">Öneriler yükleniyor...</p> : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold mb-2">🔥 En İyi İndirimler</h3>
                  <div className="space-y-2">
                    {recs.topDeals?.map((d, i) => (
                      <div key={i} className="bg-slate-800 rounded p-3 flex justify-between">
                        <span>{d.title}</span>
                        <span className="text-green-400">-{d.savings}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-2">🎁 Öne Çıkan Ücretsiz Oyunlar</h3>
                  <div className="space-y-2">
                    {recs.freeHighlights?.map((g, i) => (
                      <div key={i} className="bg-slate-800 rounded p-3">
                        <span>{g.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
