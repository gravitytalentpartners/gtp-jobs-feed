#!/usr/bin/env python3
"""GTP jobs board generator.

Input: a JSON export of the Open Searches table filtered to Post to Website = true
(the exact shape the Airtable list_records_for_table tool returns), plus overrides.json.
pages.json (job page link per job, a fallback) and manual_jobs.json (jobs with no ATS record) are
read from the same folder as overrides.json when they exist. The live board takes its job page links
from the job page map on gravityexecutives.com/jobs (kept current by page_builder.js) and only uses the
pages.json links if that map cannot be read.
Records whose Stage is Completed Placement or On Hold never reach the board, even if
Post to Website is still checked.
Output: jobs.json (the feed) and board_loader.html (the one time paste for the Squarespace code
block; it runs board.js from this repo, which draws the board and reads the feed).
Each job also gets st (state) and loc (the centre of its city, from geo/cities.txt) so the board can
answer city and ZIP searches by distance. The city name itself is never written to the feed.

Usage: build_board.py open_searches.json overrides.json out_dir version_label feed_url
"""
import json, os, re, sys, datetime

F = {
    'title': 'fldFXHEJG0vswcP8X', 'pos': 'fld8KT77VQn86rNfP', 'client': 'fldSsFLw3ySgFAJjT',
    'metro': 'fld5UPa0CIqdxSghJ', 'tags': 'fld8MDuji3ZwMSvwV', 'desc': 'fldvo9KXYArkefizu',
    'comp': 'fldvjN43yMHvMRvpa', 'sal': 'fldHKVEnJt6R2cr6T', 'internal': 'flduOBAWQWhwN06Bf',
    'stage': 'fldyqswm0O4UZG8NM', 'paymin': 'fldBFwi4wg27ZB0O4', 'city': 'flddS7e0GU3iK0QF6',
}
CLOSED = {'completed placement', 'on hold'}
FORM = 'https://airtable.com/appLD7LkoIgyCC4Bp/pagK5TijMmeWmwEYu/form'
LEAK = ['fox', 'the henry', 'culinary dropout', 'flower child', 'zinburger', 'blanco', 'doughbird',
        'greene house', 'olive & ivy', 'arrogant butcher', '110 grill', 'apex', 'tavern', 'broadway',
        'bhg', 'nautilus', 'pier 4', 'oar and iron', 'm culinary', 'opus', '2life', 'concert golf',
        'betterteam', 'cheesecake', 'raventures']


def norm_comp(c, sal):
    c = (c or '').strip()
    if not c and sal:
        c = 'Up to $%dK' % round(sal / 1000)
    return re.sub(r'(\d)k\b', r'\1K', c)


def stage_name(s):
    if isinstance(s, dict):
        s = s.get('name')
    return (s or '').strip()


def check_public(rid, role, metro, desc, tags, comp, label):
    if not (role and metro and desc):
        raise SystemExit('missing public field on %s %s' % (rid, label))
    blob = ' '.join([role, metro, ' '.join(tags), desc, comp]).lower()
    hits = [b for b in LEAK if b in blob]
    if hits:
        raise SystemExit('client identifier %s on %s' % (hits, label))


def load_cities(folder):
    """City centres from geo/cities.txt (Name|ST|lat|lng), keyed 'name|ST' in lower case."""
    path = os.path.join(folder, 'geo', 'cities.txt')
    table = {}
    if os.path.exists(path):
        for line in open(path, encoding='utf-8'):
            p = line.rstrip('\n').split('|')
            if len(p) == 4:
                table.setdefault((p[0] + '|' + p[1]).lower(), [float(p[2]), float(p[3])])
    return table


def locate(city, metro, cities, fixes):
    """Return (state, [lat, lng]) for a job. The job's own city comes first, then its metro name,
    then geo_overrides.json. The city itself never goes into the feed, only its centre point."""
    st = None
    for text in (city, metro):
        m = re.search(r',\s*([A-Z]{2})\s*$', text or '')
        if m:
            st = m.group(1)
            break
    for text in (city, metro):
        text = re.sub(r'\s*\(.*\)$', '', (text or '').strip())
        if text in fixes:
            f = fixes[text]
            return f.get('st') or st, f['loc']
        m = re.match(r'^(?:Greater\s+)?(.+?)(?:\s+Metro)?,\s*([A-Z]{2})$', text)
        if m:
            hit = cities.get((m.group(1) + '|' + m.group(2)).lower())
            if hit:
                return m.group(2), hit
    return st, None


def load_optional(folder, name, default):
    path = os.path.join(folder, name)
    if not os.path.exists(path):
        return default
    data = json.load(open(path))
    if isinstance(data, dict):
        data.pop('_note', None)
    return data


def build_jobs(records, overrides, pages=None, manual=None, cities=None, fixes=None):
    pages = pages or {}
    cities, fixes, noloc = cities or {}, fixes or {}, []
    jobs, seen, skipped = [], set(), []
    for r in records:
        v = r['cellValuesByFieldId']
        if v.get(F['internal']):
            continue
        rid = r['id'][-8:]
        if stage_name(v.get(F['stage'])).lower() in CLOSED:
            skipped.append((rid, stage_name(v.get(F['stage']))))
            continue
        o = overrides.get(rid, {})
        role = o.get('role') or (v.get(F['pos']) or '').strip()
        metro = (v.get(F['metro']) or '').strip()
        tags = [t.strip() for t in (v.get(F['tags']) or '').split(',') if t.strip()]
        desc = (v.get(F['desc']) or '').strip() + o.get('desc_suffix', '')
        sal = v.get(F['sal']) or 0
        comp = norm_comp(v.get(F['comp']), sal)
        check_public(rid, role, metro, desc, tags, comp, v.get(F['title']))
        j = {'rid': rid, 'role': role, 'metro': metro, 'tags': tags, 'desc': desc, 'comp': comp, 'sal': sal}
        j['_city'] = (v.get(F['city']) or '').strip()
        # low end of the client's posted base pay; the job page uses it as the pay floor
        pm = v.get(F.get('paymin'))
        if isinstance(pm, (int, float)) and 0 < pm <= (sal or pm):
            j['min'] = int(pm)
        if o.get('badge'):
            j['badge'] = o['badge']
        jobs.append(j)
        seen.add(rid)
    for m in (manual or []):
        rid = m['rid']
        if rid in seen:
            continue
        o = overrides.get(rid, {})
        role = o.get('role') or m.get('role', '').strip()
        tags = [t.strip() for t in m.get('tags', []) if t.strip()]
        desc = m.get('desc', '').strip() + o.get('desc_suffix', '')
        comp = norm_comp(m.get('comp'), m.get('sal') or 0)
        check_public(rid, role, m.get('metro', '').strip(), desc, tags, comp, 'manual job ' + rid)
        j = {'rid': rid, 'role': role, 'metro': m['metro'].strip(), 'tags': tags, 'desc': desc, 'comp': comp,
             'sal': m.get('sal') or 0, '_city': (m.get('city') or '').strip()}
        if o.get('badge') or m.get('badge'):
            j['badge'] = o.get('badge') or m.get('badge')
        jobs.append(j)
        seen.add(rid)
    for j in jobs:
        st, loc = locate(j.pop('_city', ''), j['metro'], cities, fixes)
        if st:
            j['st'] = st
        if loc:
            j['loc'] = [round(loc[0], 2), round(loc[1], 2)]
        else:
            noloc.append('%s %s (%s)' % (j['rid'], j['role'], j['metro']))
        url = pages.get(j['rid'])
        if url:
            if not re.match(r'^/jobs/[a-z0-9-]+$', url):
                raise SystemExit('bad job page link for %s: %s' % (j['rid'], url))
            j['url'] = url
    for line in noloc:
        print('no map point, so this job is left out of city and ZIP searches (add its metro to geo_overrides.json):', line)
    for rid, st in skipped:
        print('left off the board (stage %s): %s' % (st, rid))
    jobs.sort(key=lambda j: (-j['sal'], j['role'], j['metro']))
    for j in jobs:
        del j['sal']
    return jobs


LOADER = """<div id="gtp-board-root"></div>
<script>
(function(){var u='%sboard.js?t='+Math.floor(Date.now()/600000);
fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){new Function(t)();})
.catch(function(){document.getElementById('gtp-board-root').innerHTML='<p style="padding:40px 16px;text-align:center">Open positions are loading slowly. Please refresh in a moment.</p>';});})();
</script>
"""


def main():
    src, ovr, out, label, feed_url = sys.argv[1:6]
    records = json.load(open(src))['records']
    overrides = json.load(open(ovr))
    folder = os.path.dirname(os.path.abspath(ovr))
    pages = load_optional(folder, 'pages.json', {})
    manual = load_optional(folder, 'manual_jobs.json', {}).get('jobs', [])
    jobs = build_jobs(records, overrides, pages, manual, load_cities(folder),
                      load_optional(folder, 'geo_overrides.json', {}))
    generated = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    feed = {'generated': generated, 'count': len(jobs), 'jobs': jobs}
    json.dump(feed, open(out + '/jobs.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    base = feed_url.rsplit('/', 1)[0] + '/'
    open(out + '/board_loader.html', 'w').write(LOADER % base)
    metros = sorted(set(re.sub(r'\s*\(.*\)$', '', j['metro']) for j in jobs))
    print('jobs:', len(jobs), 'featured:', sum(1 for j in jobs if j.get('badge')), 'metros:', len(metros),
          'with job page:', sum(1 for j in jobs if j.get('url')), 'with map point:', sum(1 for j in jobs if j.get('loc')))
    print('top:', [(j['role'], j['comp']) for j in jobs[:3]])


if __name__ == '__main__':
    main()
