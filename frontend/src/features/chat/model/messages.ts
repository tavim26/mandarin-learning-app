import type { InfiniteData } from '@tanstack/react-query';
import type { ChatMessage, MessagesPage } from './types';

export type MessagesData = InfiniteData<MessagesPage, number>;

export function flattenPages(pages: readonly MessagesPage[]): ChatMessage[] {
  const seen = new Set<number>();
  const result: ChatMessage[] = [];
  for (const page of pages) {
    for (const message of page.messages) {
      if (!seen.has(message.id)) {
        seen.add(message.id);
        result.push(message);
      }
    }
  }
  return result;
}

export function appendToLastPage(data: MessagesData, added: ChatMessage[]): MessagesData {
  const lastIndex = data.pages.length - 1;
  const last = data.pages[lastIndex];
  if (!last) {
    return data;
  }
  return {
    ...data,
    pages: [...data.pages.slice(0, lastIndex), { ...last, messages: [...last.messages, ...added] }],
  };
}