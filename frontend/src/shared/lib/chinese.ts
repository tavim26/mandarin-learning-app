const CHINESE_CHARACTER = /[\u3400-\u4dbf\u4e00-\u9fff]/;

export function containsChinese(text: string): boolean {
  return CHINESE_CHARACTER.test(text);
}

export function chineseLang(text: string): 'zh-Hans' | undefined {
  return containsChinese(text) ? 'zh-Hans' : undefined;
}