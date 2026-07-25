import { memo } from 'react';
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { SECTION_TITLES, type Section } from '@/lib/nav';
import { jalaliYearLabel, toFa } from '@/lib/format';

interface HeaderProps {
  section: Section;
  onToggleMobileSidebar: () => void;
  year: number;
  onYearChange: (y: number) => void;
  onPrevYear: () => void;
  onNextYear: () => void;
}

function HeaderBase({
  section,
  onToggleMobileSidebar,
  year,
  onYearChange,
  onPrevYear,
  onNextYear,
}: HeaderProps) {
  const years = [year - 2, year - 1, year, year + 1, year + 2];
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-surface/80 px-4 py-3 backdrop-blur-xl lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-text lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted">شرکت گاز مرکزی</span>
          <ChevronLeft className="h-4 w-4 text-muted/60" />
          <span className="font-bold text-text">{SECTION_TITLES[section]}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-2 p-1">
        <button
          onClick={onPrevYear}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <select
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="cursor-pointer appearance-none bg-transparent px-1 text-center text-sm font-semibold text-text focus:outline-none"
          style={{ width: `${Math.max(toFa(year).length, 4) + 3}ch` }}
          title="سال"
        >
          {years.map((y) => (
            <option key={y} value={y}>{jalaliYearLabel(y)}</option>
          ))}
        </select>
        <button
          onClick={onNextYear}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

export const Header = memo(HeaderBase);
