import React, { useMemo, useState } from 'react';
import { Printer, RefreshCw, X } from 'lucide-react';

interface BingoPrintModalProps {
  onClose: () => void;
}

function generateCard(maxNum: 75 | 90): Array<number | 'STAR'> {
  if (maxNum === 75) {
    const cols: number[][] = [];
    for (let c = 0; c < 5; c++) {
      const start = c * 15 + 1;
      const pool = Array.from({ length: 15 }, (_, i) => start + i);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      cols.push(pool.slice(0, 5));
    }
    const grid: Array<number | 'STAR'> = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 2 && c === 2) grid.push('STAR');
        else grid.push(cols[c][r]);
      }
    }
    return grid;
  } else {
    const pool = Array.from({ length: 90 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, 24);
    const grid: Array<number | 'STAR'> = [];
    let idx = 0;
    for (let i = 0; i < 25; i++) {
      if (i === 12) grid.push('STAR');
      else grid.push(picked[idx++]);
    }
    return grid;
  }
}

export const BingoPrintModal: React.FC<BingoPrintModalProps> = ({ onClose }) => {
  const [count, setCount] = useState<number>(24);
  const [maxNum, setMaxNum] = useState<75 | 90>(75);
  const [seed, setSeed] = useState<number>(1);

  const cards = useMemo(() => {
    void seed;
    return Array.from({ length: count }, (_, idx) => ({
      id: idx + 1,
      cells: generateCard(maxNum),
    }));
  }, [count, maxNum, seed]);

  // Chunk into pages of 4 cards (2x2 on A4)
  const pages = useMemo(() => {
    const res = [];
    for (let i = 0; i < cards.length; i += 4) {
      res.push(cards.slice(i, i + 4));
    }
    return res;
  }, [cards]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1C0B0D]/95 p-4 md:p-8">
      {/* Control bar - hidden on print */}
      <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3BD78]/50 bg-[#2A0F12] p-4 shadow-xl">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#E3BD78]">
            Generator Kart Bingo do Druku
          </h2>
          <p className="text-xs text-[#F4EAD6]/70">
            Paleta Papier (#F3E7D6) & Tusz (#241012) — 4 karty na stronę A4 do przyklejenia pod krzesłami
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="rounded-xl border border-[#E3BD78]/50 bg-[#1C0B0D] px-3 py-2 text-sm font-bold text-[#F4EAD6]"
          >
            {[12, 24, 36, 48, 60, 80].map((n) => (
              <option key={n} value={n}>
                {n} kart ({n / 4} str. A4)
              </option>
            ))}
          </select>

          <select
            value={maxNum}
            onChange={(e) => setMaxNum(Number(e.target.value) as 75 | 90)}
            className="rounded-xl border border-[#E3BD78]/50 bg-[#1C0B0D] px-3 py-2 text-sm font-bold text-[#F4EAD6]"
          >
            <option value={75}>Zakres 1–75 (B-I-N-G-O)</option>
            <option value={90}>Zakres 1–90</option>
          </select>

          <button
            onClick={() => setSeed((s) => s + 1)}
            className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/50 bg-[#4A1D1F] px-3.5 py-2 text-sm font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" /> Przemieszaj
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl bg-[#E3BD78] px-5 py-2 text-sm font-extrabold text-[#241012] hover:bg-[#F4EAD6] cursor-pointer"
          >
            <Printer className="h-4 w-4" /> Drukuj / Zapisz PDF
          </button>

          <button
            onClick={onClose}
            className="rounded-xl border border-[#F4EAD6]/30 p-2 text-[#F4EAD6] hover:bg-[#B8452F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Printable Pages */}
      <div className="mx-auto max-w-4xl space-y-8 print:space-y-0 print:max-w-none">
        {pages.map((pageCards, pageIdx) => (
          <div
            key={pageIdx}
            className="bingo-sheet-page grid grid-cols-2 gap-4 rounded-2xl bg-white p-4 shadow-2xl print:rounded-none print:p-0 print:shadow-none"
          >
            {pageCards.map((card) => (
              <div
                key={card.id}
                className="flex flex-col rounded-2xl border-2 border-[#241012] bg-[#F3E7D6] p-4 text-[#241012]"
              >
                <div className="mb-2 flex items-center justify-between border-b-2 border-[#241012]/20 pb-1.5">
                  <span className="font-display text-xl font-extrabold tracking-tight text-[#B8452F]">
                    BINGO RUSH
                  </span>
                  <span className="font-mono-num text-xs font-extrabold text-[#1F4A3A]">
                    IDŹ W WIERZE • #{card.id}
                  </span>
                </div>

                {maxNum === 75 && (
                  <div className="mb-1 grid grid-cols-5 gap-1 text-center font-display text-sm font-extrabold text-[#1F4A3A]">
                    {['B', 'I', 'N', 'G', 'O'].map((l) => (
                      <div key={l}>{l}</div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-5 gap-1">
                  {card.cells.map((cell, idx) => (
                    <div
                      key={idx}
                      className={`flex aspect-square items-center justify-center rounded-lg border border-[#241012]/35 font-mono-num text-base font-extrabold ${
                        cell === 'STAR'
                          ? 'bg-[#B8452F] text-[#F3E7D6]'
                          : 'bg-white/75 text-[#241012]'
                      }`}
                    >
                      {cell === 'STAR' ? '★' : cell}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
