export const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths = {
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
export const bar = (n, label='Accuracy') => `<progress aria-label="${esc(label)}" max="100" value="${n}"></progress>`
export const time = ms => [Math.floor(ms/60000), Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
