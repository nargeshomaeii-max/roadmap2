import { memo } from 'react';
import {
  CATEGORIES, PRIORITIES, STATUSES,
  type Category, type Priority, type Status,
} from '@/lib/types';

export const CategoryBadge = memo(function CategoryBadge({ category }: { category: Category }) {
  const m = CATEGORIES[category];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${m.soft} ${m.text} px-2.5 py-1 text-xs font-medium`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
});

export const StatusBadge = memo(function StatusBadge({ status }: { status: Status }) {
  const m = STATUSES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${m.soft} ${m.text} ${m.border} px-2.5 py-1 text-xs font-medium`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
});

export const PriorityBadge = memo(function PriorityBadge({ priority }: { priority: Priority }) {
  const m = PRIORITIES[priority];
  return (
    <span className={`inline-flex items-center rounded-md ${m.soft} ${m.text} px-2 py-0.5 text-[11px] font-semibold`}>
      {m.label}
    </span>
  );
});
