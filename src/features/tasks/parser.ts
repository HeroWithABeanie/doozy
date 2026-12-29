import * as chrono from 'chrono-node';
import type { ParsedTaskInput, Priority } from '../../types';

export function parseTaskInput(input: string, now = new Date()): ParsedTaskInput {
  let remaining = input;
  let priority: Priority = 0;
  const tagIds: string[] = [];

  remaining = remaining.replace(/(^|\s)!([1-3])(?=\s|$)/g, (_, prefix: string, value: string) => {
    priority = Number(value) as Priority;
    return prefix;
  });

  remaining = remaining.replace(/#([\p{L}\p{N}_-]+)/gu, (_, tag: string) => {
    tagIds.push(tag.toLowerCase());
    return ' ';
  });

  const dates = chrono.parse(remaining, now);
  let dueAt: Date | null = null;

  if (dates[0]) {
    const date = dates[0];
    dueAt = date.start.date();
    remaining = `${remaining.slice(0, date.index)} ${remaining.slice(date.index + date.text.length)}`;
  }

  const title =
    remaining
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.!?])/g, '$1')
      .trim() || 'Untitled task';

  return {
    title,
    dueAt,
    priority,
    tagIds: [...new Set(tagIds)]
  };
}
