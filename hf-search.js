async function searchHuggingFaceClient(query, limit = 20, offset = 0) {
  const headers = ['site_name', 'site_url', 'crawled_at', 'title', 'text', 'links', 'status'];
  const cleanQuery = String(query || '').trim();

  const toCsvRow = (arr) =>
    arr.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(',');

  if (!cleanQuery) {
    return {
      status: 'success',
      query: cleanQuery,
      nrofre: 0,
      results: toCsvRow(headers) + '\n',
    };
  }

  const params = new URLSearchParams({
    dataset: 'infinity-non-comercial/sandstormsearchdatabase',
    config: 'default',
    split: 'train',
    query: cleanQuery,
    offset: Math.max(0, parseInt(offset, 10) || 0),
    length: Math.min(Math.max(1, parseInt(limit, 10) || 20), 100),
  });

  const hfHost = 'datasets-server.' + 'huggingface.co';
  const searchUrl = `https://${hfHost}/search?${params.toString()}`;

  const response = await fetch(searchUrl, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`HTTP ${response.status} from Hugging Face: ${errBody.slice(0, 300)}`);
  }

  const data = await response.json();
  const rows = data.rows || [];
  const totalMatches = data.num_rows_total ?? rows.length;

  const csvLines = [toCsvRow(headers)];
  for (const item of rows) {
    const rowData = item.row || {};
    csvLines.push(toCsvRow(headers.map((col) => rowData[col] ?? '')));
  }

  return {
    status: 'success',
    query: cleanQuery,
    nrofre: totalMatches,
    results: csvLines.join('\n') + '\n',
  };
}
