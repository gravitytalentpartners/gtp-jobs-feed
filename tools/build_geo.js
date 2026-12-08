// Builds the location lookup files in geo/ from the "zipcodes" npm package (US only).
// Run once, or again when the package updates: npm i zipcodes && node tools/build_geo.js
const fs = require('fs'), path = require('path');
const codes = require('zipcodes').codes;
const out = path.join(__dirname, '..', 'geo');
const cities = {}, zips = {};
for (const z of Object.keys(codes)) {
  const c = codes[z];
  if (c.country !== 'US' || /^(AE|AP|AA)$/.test(c.state) || !/^\d{5}$/.test(z) || !c.city || !c.state) continue;
  if (typeof c.latitude !== 'number' || typeof c.longitude !== 'number' || (!c.latitude && !c.longitude)) continue;
  const k = c.city + '|' + c.state;
  (cities[k] = cities[k] || { n: 0, la: [], lo: [] });
  cities[k].n++; cities[k].la.push(c.latitude); cities[k].lo.push(c.longitude);
  (zips[z[0]] = zips[z[0]] || []).push([z, c.latitude.toFixed(2), c.longitude.toFixed(2), c.city, c.state].join('|'));
}
const med = a => { a.sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
// most ZIP codes first, so larger places lead the suggestions
const rows = Object.keys(cities).map(k => [k, cities[k]]).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1))
  .map(([k, v]) => k + '|' + med(v.la).toFixed(2) + '|' + med(v.lo).toFixed(2));
fs.writeFileSync(path.join(out, 'cities.txt'), rows.join('\n') + '\n');
for (const d of Object.keys(zips)) fs.writeFileSync(path.join(out, 'zip' + d + '.txt'), zips[d].sort().join('\n') + '\n');
console.log('cities', rows.length, 'zip files', Object.keys(zips).length);
