export function shuffle(items, random = Math.random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function filter(bank, criteria) {
  return bank.filter(q => Object.entries(criteria).every(([key, values]) =>
    !values.length || values.some(value => [q[key]].flat().includes(value))))
}
export const sample = (bank, n) => shuffle([...new Set(bank.map(q => q.id))]).slice(0,n)
