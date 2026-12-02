// src/features/teacher-content/model/ordering.ts

export function nextOrderIndex(items: readonly { orderIndex: number | null }[]): number {
  return items.reduce((highest, item) => Math.max(highest, item.orderIndex ?? -1), -1) + 1;
}