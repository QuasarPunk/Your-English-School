export async function load(read = async path => {
  const response = await fetch('./data/' + path)
  if (!response.ok) throw Error(path)
  return response.json()
}) {
  const m = await read('manifest.json')
  const [taxonomy, readings, lessons, ...banks] = await Promise.all(
    [m.taxonomy, m.readings, m.lessons, ...m.banks].map(read))
  const questions = banks.flat()
  const index = rows => new Map(rows.map(row => [row.id, row]))
  return { taxonomy, readings, lessons, questions, byId:index(questions), texts:index(readings) }
}
