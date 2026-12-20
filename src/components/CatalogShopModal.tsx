import React, { useMemo, useState } from 'react';
import { CATALOG_BY_ID, CATALOG_ITEMS, CATEGORY_LABELS_TH } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import { ItemCategory, PlayerProgress } from '../game/types';
import { ItemThumbnail } from './ItemThumbnail';

interface CatalogShopModalProps {
  progress: PlayerProgress;
  initialTab?: 'bag' | 'shop' | 'trophies';
  onBuyItem: (itemId: string) => void;
  onEatItem: (itemId: string) => void;
  onHoldItem: (itemId: string) => void;
  onToggleTrophy: (trophyId: string) => void;
  onClose: () => void;
}

export const CatalogShopModal: React.FC<CatalogShopModalProps> = ({
  progress,
  initialTab = 'bag',
  onBuyItem,
  onEatItem,
  onHoldItem,
  onToggleTrophy,
  onClose,
}) => {
  const [tab, setTab] = useState<'bag' | 'shop' | 'trophies'>(initialTab);
  const [category, setCategory] = useState<ItemCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const pageSize = 24;

  const bagItems = useMemo(() => {
    return Object.entries(progress.inventory)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ item: CATALOG_BY_ID[id], qty }))
      .filter((entry) => Boolean(entry.item))
      .filter((entry) => (category === 'all' ? true : entry.item.category === category))
      .filter((entry) => (!search.trim() ? true : entry.item.nameTh.includes(search.trim())));
  }, [progress.inventory, category, search]);

  const shopItems = useMemo(() => {
    const q = search.trim();
    return CATALOG_ITEMS.filter((i) => i.price > 0)
      .filter((i) => (category === 'all' ? true : i.category === category))
      .filter((i) => (!q ? true : i.nameTh.includes(q) || i.descriptionTh.includes(q)));
  }, [category, search]);

  const trophyItems = useMemo(() => {
    return CATALOG_ITEMS.filter((i) => i.displayableTrophy && (progress.inventory[i.id] ?? 0) > 0);
  }, [progress.inventory]);

  const pagedShop = shopItems.slice(page * pageSize, (page + 1) * pageSize);
  const maxPage = Math.max(1, Math.ceil(shopItems.length / pageSize));

  const t = UI_LOCALE.catalog;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-6xl max-h-[90vh] flex flex-col rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/40 pb-4 mb-4">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl md:text-4xl font-bold text-amber-300">
              {t.titlePrefix} ({CATALOG_ITEMS.length.toLocaleString()} รายการ)
            </h2>
            <div className="font-lanna-ui text-base sm:text-lg text-amber-100 tabular-nums">
              ยอดเงินคงเหลือ: <span className="text-amber-300 font-bold">{UI_LOCALE.common.currencySymbol}{Math.round(progress.baht).toLocaleString()}</span> • {UI_LOCALE.common.energyLabel}: {Math.round(progress.energy)}%
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto shrink-0 rounded-xl border-2 border-amber-400 bg-stone-900 hover:bg-amber-800 px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold text-amber-100"
          >
            {UI_LOCALE.common.closeWindow}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setTab('bag')}
            className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
              tab === 'bag' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
            }`}
          >
            {t.tabBag} ({Object.keys(progress.inventory).length})
          </button>
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
              tab === 'shop' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
            }`}
          >
            {t.tabShop} ({CATALOG_ITEMS.length.toLocaleString()}+)
          </button>
          <button
            type="button"
            onClick={() => setTab('trophies')}
            className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
              tab === 'trophies' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
            }`}
          >
            {t.tabTrophies} ({progress.placedTrophies.length}/8)
          </button>
        </div>

        {/* Filter Bar */}
        {tab !== 'trophies' && (
          <div className="flex flex-wrap gap-3 mb-4">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder={t.searchPlaceholder}
              className="flex-1 min-w-[220px] rounded-xl border-2 border-amber-600/60 bg-stone-950 px-4 py-2 font-lanna-ui text-lg text-amber-50 focus:border-amber-300 focus:outline-none"
            />
            <select
              aria-label={t.categoryAria}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as ItemCategory | 'all');
                setPage(0);
              }}
              className="rounded-xl border-2 border-amber-600/60 bg-stone-950 px-4 py-2 font-lanna-ui text-lg text-amber-100"
            >
              {Object.entries(CATEGORY_LABELS_TH).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Content List */}
        <div className="flex-1 overflow-y-auto lanna-scroll pr-1">
          {tab === 'bag' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {bagItems.length === 0 ? (
                <div className="col-span-full text-center py-10 font-lanna-body text-xl text-amber-200/80">
                  {t.emptyBag}
                </div>
              ) : (
                bagItems.map(({ item, qty }) => (
                  <div key={item.id} className="rounded-2xl border-2 border-amber-600/50 bg-stone-900/90 p-3.5 flex flex-col justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <ItemThumbnail item={item} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-lanna-ui text-lg sm:text-xl font-bold text-amber-200 leading-snug">{item.nameTh}</h3>
                          <span className="shrink-0 rounded-lg bg-amber-800/80 px-2.5 py-0.5 font-lanna-ui text-base font-bold text-amber-100 tabular-nums">
                            x{qty}
                          </span>
                        </div>
                        <p className="font-lanna-body text-sm sm:text-base text-amber-100/80 mt-0.5 leading-snug">{item.descriptionTh}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.energyRestore && (
                        <button
                          type="button"
                          onClick={() => onEatItem(item.id)}
                          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 font-lanna-ui text-base font-bold text-white"
                        >
                          🍽️ ทาน (+{item.energyRestore} พลัง)
                        </button>
                      )}
                      {item.heldVisual && item.heldVisual !== 'none' && (
                        <button
                          type="button"
                          onClick={() => onHoldItem(item.id)}
                          className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-1.5 font-lanna-ui text-base font-bold text-stone-950"
                        >
                          {t.holdIn3dBtn}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'shop' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {pagedShop.map((item) => (
                  <div key={item.id} className="rounded-2xl border-2 border-amber-600/50 bg-stone-900/90 p-3.5 flex flex-col justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <ItemThumbnail item={item} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-lanna-ui text-lg sm:text-xl font-bold text-amber-200 leading-snug">{item.nameTh}</h3>
                          <span className="shrink-0 rounded-lg bg-stone-800 px-2.5 py-0.5 font-lanna-ui text-lg font-bold text-amber-300 tabular-nums">
                            ฿{item.price}
                          </span>
                        </div>
                        <div className="font-lanna-ui text-xs sm:text-sm text-amber-400 mt-0.5">{CATEGORY_LABELS_TH[item.category]}</div>
                        <p className="font-lanna-body text-sm sm:text-base text-amber-100/80 mt-0.5 leading-snug">{item.descriptionTh}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBuyItem(item.id)}
                      className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 font-lanna-ui text-lg font-bold text-stone-950"
                    >
                      {t.buyBtnPrefix} (฿{item.price})
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-xl border border-amber-500 px-4 py-1.5 font-lanna-ui text-lg text-amber-100 disabled:opacity-40"
                >
                  {t.prevPage}
                </button>
                <span className="font-lanna-ui text-lg text-amber-200 tabular-nums">
                  หน้า {page + 1} / {maxPage} ({shopItems.length.toLocaleString()} รายการ)
                </span>
                <button
                  type="button"
                  disabled={page + 1 >= maxPage}
                  onClick={() => setPage((p) => Math.min(maxPage - 1, p + 1))}
                  className="rounded-xl border border-amber-500 px-4 py-1.5 font-lanna-ui text-lg text-amber-100 disabled:opacity-40"
                >
                  {t.nextPage}
                </button>
              </div>
            </>
          )}

          {tab === 'trophies' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trophyItems.length === 0 ? (
                <div className="col-span-full text-center py-10 font-lanna-body text-xl text-amber-200/80">
                  {t.emptyTrophies}
                </div>
              ) : (
                trophyItems.map((tr) => {
                  const placed = progress.placedTrophies.includes(tr.id);
                  return (
                    <div key={tr.id} className="rounded-2xl border-2 border-amber-500/70 bg-stone-900/90 p-4 flex items-center justify-between gap-3">
                      <ItemThumbnail item={tr} size="sm" />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-lanna-ornate text-xl sm:text-2xl font-bold text-amber-300">🏆 {tr.nameTh}</h3>
                        <p className="font-lanna-body text-sm sm:text-base text-amber-100/85 mt-0.5">{tr.descriptionTh}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleTrophy(tr.id)}
                        className={`shrink-0 rounded-xl px-4 py-2 font-lanna-ui text-base sm:text-lg font-bold ${
                          placed ? 'bg-rose-700 hover:bg-rose-600 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {placed ? t.stowTrophy : t.placeTrophy}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
