import { describe, expect, it } from 'vitest';
import { parseTaskInput } from './parser';

describe('parseTaskInput', () => {
  it('extracts a natural date, priority, and tags', () => {
    const now = new Date(2026, 0, 1, 12, 0);
    const result = parseTaskInput('Call dentist Friday 3pm !1 #health', now);

    expect(result.title).toBe('Call dentist');
    expect(result.priority).toBe(1);
    expect(result.tagIds).toEqual(['health']);
    expect(result.dueAt).toEqual(new Date(2026, 0, 2, 15, 0));
  });

  it('keeps tasks without dates and normalizes tags', () => {
    const result = parseTaskInput('Buy milk #Errands #errands !3');

    expect(result.title).toBe('Buy milk');
    expect(result.dueAt).toBeNull();
    expect(result.priority).toBe(3);
    expect(result.tagIds).toEqual(['errands']);
  });

  it('uses a fallback title when only metadata is supplied', () => {
    const result = parseTaskInput('!2 #home');

    expect(result.title).toBe('Untitled task');
    expect(result.priority).toBe(2);
    expect(result.tagIds).toEqual(['home']);
  });
});
