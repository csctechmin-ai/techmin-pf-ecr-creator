/** Lightweight RFC-4180-style delimited text reader for CSV, TSV and semicolon exports. */
export function detectDelimiter(text) {
  const sample = String(text || '').slice(0, 65536);
  const firstLine = sample.split(/\r?\n/).find(line => line.trim() !== '') || sample;
  const candidates = [',', ';', '\t', '|'];
  const counts = new Map(candidates.map(c => [c, 0]));
  let quoted = false;
  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"' && quoted && firstLine[i + 1] === '"') { i++; continue; }
    if (ch === '"') { quoted = !quoted; continue; }
    if (!quoted && counts.has(ch)) counts.set(ch, counts.get(ch) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

export function parseDelimitedText(input, explicitDelimiter, headerRow = 1) {
  const text = String(input ?? '').replace(/^\uFEFF/, '');
  const delimiter = explicitDelimiter || detectDelimiter(text);
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === delimiter && !quoted) { row.push(cell); cell = ''; }
    else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = []; cell = '';
    } else cell += ch;
  }
  if (quoted) throw new Error('Delimited file contains an unclosed quoted field.');
  row.push(cell);
  if (row.length > 1 || String(row[0] ?? '').trim() !== '' || rows.length) rows.push(row);
  return rowsToObjects(rows, headerRow);
}

export function getTabularHeaders(rows) {
  return rows?.length ? Object.keys(rows[0]).filter(k => !k.startsWith('__')) : [];
}

export function rowsToObjects(rows, headerRow = 1) {
  if (!Array.isArray(rows) || !rows.length) return [];
  const requestedIndex = Math.max(0, Number(headerRow || 1) - 1);
  if (requestedIndex >= rows.length) throw new Error('Header row number exceeds the number of rows in the file.');
  const headerIndex = requestedIndex;
  const rawHeaders = (rows[headerIndex] || []).map((v, i) => String(v ?? '').trim() || `Column ${i + 1}`);
  const seen = new Map();
  const headers = rawHeaders.map(h => { const count = (seen.get(h) || 0) + 1; seen.set(h, count); return count === 1 ? h : `${h} (${count})`; });
  return rows.slice(headerIndex + 1).filter(values => values.some(v => String(v ?? '').trim() !== '')).map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])));
}
