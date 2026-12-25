/* Full class names, because Tailwind only finds classes written out in the code */
const accents = ['bg-cool-blue', 'bg-jade', 'bg-plum-noir', 'bg-wasabi', 'bg-persimmon'] as const

/* The same id always gets the same colour */
export function accentFor(id: string): (typeof accents)[number] {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return accents[hash % accents.length]!
}
