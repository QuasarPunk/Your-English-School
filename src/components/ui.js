export const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths = {
  library:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
  progress:'M4 20v-6m8 6V8m8 12V3',
  check:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
  cross:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9l6 6m0-6-6 6',
  target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  streak:'M10 2q8 4 7 10l3-3c5 15-18 18-16 4 1-4 4-6 4-6l1 5q4-4 1-10Z',
  home:'M3 10l9-8 9 8v11H3zM9 21v-7h6v7',
  screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
  robot:'M4 7h16v13H4zM12 7V3m-2 0h4M8 12v1m8-1v1m-7 4h6',
  leaf:'M4 19C-1 4 14 8 21 2c0 14-4 21-17 17zm-2 3 13-12',
  science:'M9 3v7L3 21h18l-6-11V3M7 3h10M7 15h10',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  history:'M2 9l10-6 10 6zM5 12v6m7-6v6m7-6v6M2 21h20',
  people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21a8 7 0 0 1 16 0m0-17q6 4 0 8m1 3q3 1 3 6',
  work:'M2 7h20v14H2zM9 7V3h6v4M2 12h20m-10 0v3',
  travel:'M2 13l8-4V3a2 2 0 0 1 4 0v6l8 4v3l-8-2v5l2 2H8l2-2v-5l-8 2z',
  moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  sun:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  practice:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4M4 16l4 4M13 21h8',
  exams:'M8 5H5v17h14V5h-3M8 3h8v4H8zM8 14l3 3 5-6',
  review:'M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v6l3 2',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z'
}
export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export const select = (key, values, chosen) => `<select name="${key}">${values.map(v=>`<option ${v==chosen?'selected':''}>${esc(v)}</option>`).join('')}</select>`
export const link = (route, label, style='') => `<a class="btn ${style}" href="#${route}">${label}</a>`
export const bar = (n, label='session.accuracy') => `<progress data-aria-label="${esc(label)}" max="100" value="${n}"></progress>`
export const time = ms => [Math.floor(ms/60000), Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
