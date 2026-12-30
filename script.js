
const $ = id => document.getElementById(id);

const cols = [
    '歌唱日',
    '曲名',
    '原曲アーティスト',
    '曲順',
    '開始時間',
    '備考',
    'アーカイブ'
];

let rows = [], page = 1, sort = 0, dir = -1;
const size = 25;

function parse(s) {
    s = s.replace(/^\uFEFF/, '');
    let out = [], row = [], v = '', quoted = false;

    for (let i = 0; i < s.length; i++) {
        let c = s[i];

        if (c === '"') {
            if (quoted && s[i + 1] === '"') {
                v += '"';
                i++;
            } else {
                quoted = !quoted;
            }
        } else if (!quoted && c === ',') {
            row.push(v);
            v = '';
        } else if (!quoted && (c === '\n' || c === '\r')) {
            if (c === '\r' && s[i + 1] === '\n') i++;
            row.push(v);
            if (row.some(Boolean)) out.push(row);
            row = [];
            v = '';
        } else {
            v += c;
        }
    }

    row.push(v);
    if (row.some(Boolean)) out.push(row);
    return out;
}

const norm = s => String(s || '').normalize('NFKC').toLowerCase();

const date = s => {
    let m = String(s).match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    return m
        ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
        : s;
};

function link(r) {
    try {
        let u = new URL(r[6]);

        if (
            !['www.youtube.com', 'youtube.com', 'youtu.be', 'm.youtube.com'].includes(u.hostname)
            || u.protocol !== 'https:'
        ) return null;

        let p = r[4].split(':').map(Number);

        if (p.every(Number.isFinite) && r[4]) {
            u.searchParams.set('t', p.reduce((a, b) => a * 60 + b, 0) + 's');
        }

        return u.href;
    } catch {
        return null;
    }
}

function render() {
    let terms = norm($('q').value).trim().split(/\s+/).filter(Boolean);

    let filtered = rows.filter(r =>
        terms.every(t => norm(r.join(' ')).includes(t))
        && (!$('artist').value || r[2] === $('artist').value)
        && (!$('from').value || r[0] >= $('from').value)
        && (!$('to').value || r[0] <= $('to').value)
    );

    filtered.sort((a, b) =>
        dir * String(a[sort] || '').localeCompare(
            String(b[sort] || ''), 'ja', { numeric: true }
        )
    );

    let max = Math.max(1, Math.ceil(filtered.length / size));
    page = Math.min(max, Math.max(1, page));

    $('status').textContent =
        `${filtered.length} 件 / 全 ${rows.length} 件`;

    $('body').replaceChildren();

    for (let r of filtered.slice((page - 1) * size, page * size)) {
        let tr = document.createElement('tr');

        cols.forEach((_, i) => {
            let td = document.createElement('td');
            let url = i === 6 ? link(r) : null;

            if (url) {
                let a = document.createElement('a');
                a.href = url;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = '視聴 ↗';
                td.append(a);
            } else {
                td.textContent = i === 6 ? '—' : r[i] || '—';
            }

            tr.append(td);
        });

        $('body').append(tr);
    }

    $('page').textContent = `${page} / ${max}`;
    $('prev').disabled = page === 1;
    $('next').disabled = page === max;

    document.querySelectorAll('th button').forEach((b, i) =>
        b.textContent = cols[i] + (sort === i ? (dir === 1 ? ' ↑' : ' ↓') : '')
    );
}

cols.forEach((c, i) => {
    let th = document.createElement('th');
    let b = document.createElement('button');

    b.textContent = c;

    b.onclick = () => {
        dir = sort === i ? -dir : 1;
        sort = i;
        page = 1;
        render();
    };

    th.append(b);
    $('head').append(th);
});

for (let id of ['q', 'artist', 'from', 'to']) {
    $(id).addEventListener('input', () => {
        page = 1;
        render();
    });
}

$('reset').onclick = () => {
    for (let id of ['q', 'artist', 'from', 'to']) {
        $(id).value = '';
    }
    page = 1;
    render();
};

$('prev').onclick = () => {
    page--;
    render();
};

$('next').onclick = () => {
    page++;
    render();
};

fetch('songs.csv?v=' + Date.now(), { cache: 'no-store' })
    .then(r => {
        if (!r.ok) throw Error(r.status);
        return r.text();
    })
    .then(s => {
        let data = parse(s);

        if (!data.length) throw Error('CSV header');

        const headers = data[0].map(h => h.trim());
        const indices = cols.map(c => headers.indexOf(c));

        if (indices.some(i => i < 0)) {
            throw Error('CSV header');
        }

        rows = data.slice(1).map(raw => {
            const r = indices.map(i => raw[i] ?? '');
            r[0] = date(r[0]);
            return r;
        });

        $('total').textContent = rows.length;

        $('unique').textContent = new Set(
            rows.map(r => norm(r[1]) + '|' + norm(r[2]))
        ).size;

        let artists = [...new Set(
            rows.map(r => r[2]).filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'ja'));

        $('artists').textContent = artists.length;

        for (let a of artists) {
            $('artist').add(new Option(a, a));
        }

        render();
    })
    .catch(err => {
        console.error('songs.csv の読み込みに失敗しました:', err);
        $('status').textContent =
            'CSVを読み込めません：' + (err && err.message ? err.message : '不明なエラー');
    });
