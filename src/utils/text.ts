/* Makes texts comparable whatever their letter case and Latin accents.
   Only marks after a Latin letter are removed: in Japanese they change the letter, as in か and が. */
export function normalizeText(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .replaceAll('đ', 'd')
    .normalize('NFC')
}
