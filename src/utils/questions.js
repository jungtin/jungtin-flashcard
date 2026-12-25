/* One question per line: "original<TAB>learning", as copied from a spreadsheet */
export function parseBulk(text) {
  return text
    .split('\n')
    .map((line) => line.split('\t').map((cell) => cell.trim()))
    .filter(([original, learning]) => original && learning)
    .map(([original, learning]) => ({ original, learning }))
}

/* A random question, avoiding the current one when there is another choice */
export function pickNext(questions, currentId, random = Math.random) {
  const others = questions.filter((question) => question.id !== currentId)
  const pool = others.length ? others : questions
  return pool[Math.floor(random() * pool.length)] ?? null
}
