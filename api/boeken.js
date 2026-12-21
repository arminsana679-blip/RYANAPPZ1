// Zoekt boeken via Google Books en Open Library (reserve als de browser het niet zelf mag).
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=3600');
  const q = String((req.query && req.query.q) || '').slice(0, 120).trim();
  if (!q) { res.status(200).json({}); return; }
  const haal = async (url) => { try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const [google, ol] = await Promise.all([
    haal('https://www.googleapis.com/books/v1/volumes?printType=books&maxResults=40&q=' + encodeURIComponent(q)),
    haal('https://openlibrary.org/search.json?limit=100&fields=key,title,subtitle,author_name,cover_i,number_of_pages_median,subject,first_publish_year&q=' + encodeURIComponent(q)),
  ]);
  res.status(200).json({ google, ol });
};
