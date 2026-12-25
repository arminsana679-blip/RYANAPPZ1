(async () => { const uit = [];
  const b = 'https://ryanappz1-git-' + process.env.TAK + '-af-team7.vercel.app';
  for (const u of [b + '/api/turn', b + '/api/video?q=voetbal', b + '/api/video?q=dino']) { try { const r = await fetch(u, { redirect: 'manual' }); let t = await r.text(); if (/turn/.test(u)) { try { const d = JSON.parse(t); t = 'aantal ' + [].concat(d.iceServers || []).length + ' fout ' + d.fout; } catch (e) {} } uit.push(u + ' ' + r.status + ' ' + t.slice(0, 150)); } catch (e) { uit.push(u + ' ' + e.message); } }
  const w = ['dinosaurus voor kinderen', 'lego', 'minecraft', 'sinterklaas', 'paw patrol', 'schoolplein', 'tekenen', 'treinen', 'vulkaan', 'hamster'];
  for (const q of w) { const d = await fetch('https://ryanappz1.vercel.app/api/video?q=' + encodeURIComponent(q)).then((r) => r.json()); uit.push('LIVE ' + q + ' ' + d.videos.length + ' ' + (d.fout || '')); }
  console.log('::notice title=diag::' + uit.join('\n').replace(/%/g, '%25').replace(/\n/g, '%0A')); })();
