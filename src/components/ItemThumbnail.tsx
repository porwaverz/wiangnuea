import React from 'react';
import { CatalogItem } from '../game/types';

interface ItemThumbnailProps {
  item: CatalogItem;
  size?: 'sm' | 'md';
}

export const ItemThumbnail: React.FC<ItemThumbnailProps> = ({ item, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';
  const swatch = item.colorHex;
  const visual = item.heldVisual;

  const bgGradient =
    item.rarity === 'legendary'
      ? 'from-amber-900/95 via-amber-800/80 to-stone-900 border-amber-300'
      : item.rarity === 'rare'
      ? 'from-emerald-950/90 via-stone-900 to-stone-950 border-emerald-400/80'
      : 'from-stone-800/95 to-stone-950 border-amber-600/60';

  const renderGraphic = () => {
    if (visual === 'bowl_khaosoi' || (item.category === 'food' && (item.id.includes('khao_soi') || item.id.includes('nam_ngiao') || item.id.includes('jok') || item.id.includes('cup') || item.id.includes('laab') || item.id.includes('kaeng')))) {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <ellipse cx="32" cy="36" rx="22" ry="7" fill="#ea580c" />
          <path d="M10 36 Q12 53 32 53 Q52 53 54 36 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          <path d="M20 33 Q32 25 44 33" fill="none" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="38" y1="30" x2="54" y2="14" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <line x1="42" y1="32" x2="57" y2="18" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }

    if (visual === 'snack_drink' || item.id.startsWith('conv_')) {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <rect x="33" y="16" width="16" height="36" rx="4" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
          <rect x="37" y="10" width="8" height="6" rx="1.5" fill="#ef4444" />
          <rect x="35" y="28" width="12" height="10" fill="#fef9c3" />
          <rect x="13" y="24" width="22" height="28" rx="4" fill="#f97316" stroke="#fed7aa" strokeWidth="2" />
          <circle cx="24" cy="37" r="5" fill="#fef08a" />
        </svg>
      );
    }

    if (visual === 'khantoke') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M22 42 L18 54 L46 54 L42 42 Z" fill="#78350f" stroke="#f59e0b" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="24" ry="8" fill="#b91c1c" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="23" cy="34" r="5" fill="#fef3c7" />
          <circle cx="33" cy="32" r="5.5" fill="#ea580c" />
          <circle cx="42" cy="35" r="4.5" fill="#d9a760" />
        </svg>
      );
    }

    if (visual === 'mortar') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M16 30 L48 30 L42 52 L22 52 Z" fill="#6b7280" stroke="#9ca3af" strokeWidth="2" />
          <ellipse cx="32" cy="30" rx="16" ry="5" fill="#4b5563" />
          <line x1="34" y1="30" x2="48" y2="12" stroke="#92400e" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="27" cy="29" r="3.5" fill="#22c55e" />
        </svg>
      );
    }

    if (visual === 'bamboo_rice' || item.category === 'food') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <rect x="16" y="24" width="24" height="26" rx="5" fill="#d9a760" stroke="#92400e" strokeWidth="2" />
          <rect x="15" y="19" width="26" height="8" rx="3" fill="#b45309" />
          <circle cx="44" cy="40" r="9" fill="#991b1b" stroke="#fbbf24" strokeWidth="2" />
        </svg>
      );
    }

    if (visual === 'coffee_tray' || item.category === 'gift') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <rect x="12" y="44" width="40" height="7" rx="3" fill="#78350f" />
          <path d="M18 24 L34 24 L31 44 L21 44 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
          <path d="M38 20 L48 20 L50 44 L36 44 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
          <path d="M23 14 Q26 10 25 18" fill="none" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    if (item.category === 'herb' || visual === 'herbs') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M16 50 Q16 20 46 14 Q44 46 16 50 Z" fill="#22c55e" stroke="#86efac" strokeWidth="2" />
          <path d="M16 50 Q30 32 42 18" fill="none" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="42" cy="42" r="7" fill="#ef4444" />
        </svg>
      );
    }

    if (item.category === 'amulet' || visual === 'incense' || visual === 'lantern' || visual === 'sword') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <rect x="20" y="14" width="24" height="32" rx="6" fill="#f59e0b" stroke="#fef08a" strokeWidth="2.5" />
          <ellipse cx="32" cy="14" rx="12" ry="3.5" fill="#d97706" />
          <ellipse cx="32" cy="46" rx="10" ry="3" fill="#b45309" />
          <line x1="26" y1="46" x2="26" y2="56" stroke="#ef4444" strokeWidth="2" />
          <line x1="32" y1="46" x2="32" y2="58" stroke="#ef4444" strokeWidth="2" />
          <line x1="38" y1="46" x2="38" y2="56" stroke="#ef4444" strokeWidth="2" />
        </svg>
      );
    }

    if (item.category === 'hair') {
      const isBun = item.id.includes('bun');
      const isBob = item.id.includes('bob');
      const isWolf = item.id.includes('wolf');
      const isLong = item.id.includes('long');
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <circle cx="32" cy="36" r="14" fill="#eec39a" />
          <circle cx="27" cy="36" r="2" fill="#1c1917" />
          <circle cx="37" cy="36" r="2" fill="#1c1917" />
          {isBun && <circle cx="32" cy="14" r="9" fill={swatch || '#241914'} stroke="#fbbf24" strokeWidth="1.5" />}
          {isWolf ? (
            <path d="M14 40 Q14 14 32 14 Q50 14 50 40 L45 48 L40 34 L32 24 L24 34 L19 48 Z" fill={swatch || '#241914'} />
          ) : isLong ? (
            <path d="M15 54 L15 28 Q15 12 32 12 Q49 12 49 28 L49 54 L42 54 L42 28 Q32 20 22 28 L22 54 Z" fill={swatch || '#241914'} />
          ) : isBob ? (
            <path d="M15 44 Q14 14 32 14 Q50 14 49 44 L44 42 Q44 24 32 23 Q20 24 20 42 Z" fill={swatch || '#241914'} />
          ) : (
            <path d="M16 34 Q16 14 32 14 Q48 14 48 34 Q40 24 32 26 Q24 24 16 34 Z" fill={swatch || '#241914'} />
          )}
        </svg>
      );
    }

    if (item.category === 'bottom') {
      const isSinh = item.id.includes('sinh') || item.id.includes('skirt');
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          {isSinh ? (
            <>
              <path d="M20 14 L44 14 L50 52 L14 52 Z" fill={swatch || '#7c2d12'} stroke="#fef3c7" strokeWidth="2" />
              <rect x="16" y="40" width="32" height="8" fill="#fbbf24" />
            </>
          ) : (
            <path d="M18 14 L46 14 L48 52 L36 52 L32 30 L28 52 L16 52 Z" fill={swatch || '#1e3a8a'} stroke="#e2e8f0" strokeWidth="2" />
          )}
        </svg>
      );
    }

    if (item.category === 'shoes_acc') {
      if (item.id.includes('glasses')) {
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
            <circle cx="21" cy="34" r="10" fill="#bae6fd" fillOpacity="0.45" stroke={swatch || '#fbbf24'} strokeWidth="3.5" />
            <circle cx="43" cy="34" r="10" fill="#bae6fd" fillOpacity="0.45" stroke={swatch || '#fbbf24'} strokeWidth="3.5" />
            <line x1="31" y1="34" x2="33" y2="34" stroke={swatch || '#fbbf24'} strokeWidth="3.5" />
          </svg>
        );
      }
      if (item.id.includes('scarf')) {
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
            <path d="M14 22 Q32 14 50 22 L48 34 Q32 26 16 34 Z" fill={swatch || '#e11d48'} stroke="#fef08a" strokeWidth="2" />
            <rect x="34" y="28" width="12" height="24" rx="4" fill={swatch || '#e11d48'} stroke="#fef08a" strokeWidth="2" />
          </svg>
        );
      }
      if (item.id.includes('umbrella') || item.id.includes('hat')) {
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
            <path d="M8 34 Q32 8 56 34 Z" fill={swatch || '#f43f5e'} stroke="#fde68a" strokeWidth="2" />
            <line x1="32" y1="34" x2="32" y2="54" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M12 42 Q14 28 24 28 L34 38 L52 40 Q56 44 52 50 L14 50 Z" fill={swatch || '#78350f'} stroke="#fef3c7" strokeWidth="2" />
        </svg>
      );
    }

    if (item.category === 'textile' || item.category === 'top') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M18 16 L26 12 L38 12 L46 16 L54 26 L46 32 L43 26 L43 52 L21 52 L21 26 L18 32 L10 26 Z" fill={swatch || '#b83b3b'} stroke="#fef3c7" strokeWidth="2" />
          <rect x="21" y="42" width="22" height="6" fill="#fbbf24" />
        </svg>
      );
    }

    if (item.category === 'postcard') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <rect x="10" y="16" width="44" height="32" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <path d="M14 44 L26 26 L36 38 L44 28 L50 44 Z" fill="#0284c7" />
          <circle cx="44" cy="24" r="4" fill="#f97316" />
        </svg>
      );
    }

    if (item.category === 'trophy') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M20 14 L44 14 L40 34 Q32 42 24 34 Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="2" />
          <rect x="29" y="38" width="6" height="10" fill="#d97706" />
          <rect x="20" y="48" width="24" height="6" rx="2" fill="#78350f" stroke="#fbbf24" strokeWidth="1.5" />
        </svg>
      );
    }

    // Default ingredient / tool / furniture
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
        <rect x="16" y="18" width="32" height="30" rx="6" fill={swatch || '#92400e'} stroke="#fbbf24" strokeWidth="2" />
        <circle cx="32" cy="33" r="8" fill="#fef08a" opacity="0.85" />
      </svg>
    );
  };

  return (
    <div
      className={`${dim} shrink-0 rounded-2xl border-2 bg-gradient-to-br ${bgGradient} flex items-center justify-center shadow-md overflow-hidden`}
    >
      {renderGraphic()}
    </div>
  );
};
