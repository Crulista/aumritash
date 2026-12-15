// Only fixed destinations can be resumed. Never navigate to a URL from browser storage.
(() => {
    const get = k => { try { return localStorage.getItem('aumritash-' + k); } catch { return null; } };
    const set = (k,v) => { try { localStorage.setItem('aumritash-' + k, v); } catch {} };
    const chapters = ['work','games','stories'];
    const parts = {leagues:12,captainside:9,dubdub:1};
    function list(k,allowed) {
        try { return [...new Set(JSON.parse(get(k)).filter(v => allowed.includes(v)))]; }
        catch { return []; }
    }
    const enabled = () => get('personal') !== 'off';
    const done = () => list('finished',Object.keys(parts));
    function save(story,i) {
        if (enabled()) set('resume',story+'/'+(i+1));
    }
    function complete(story) {
        if (!enabled()) return;
        set('finished', JSON.stringify([...new Set([...done(),story])]));
        set('resume','');
    }
    function destination() {
        if (!enabled()) return null;
        const [story,n] = (get('resume') || '').split('/');
        if (Object.hasOwn(parts,story) && /^[1-9]\d?$/.test(n) && +n <= parts[story]) {
            return {url:'work/#'+story+'/'+n,label:({leagues:'Leagues',captainside:'CaptainSide',dubdub:'dubdub'})[story]+' · '+n+'/'+parts[story]};
        }
        const finished = done(), seen = list('seen',chapters);
        if (finished.length===3 && !get('epilogue')) return {url:'present/',label:'The ending'};
        if (finished.length && finished.length < 3) {
            const id = Object.keys(parts).find(s=>!finished.includes(s));
            return {url:'work/#'+id,label:'Next story'};
        }
        if (seen.length===3 && get('kindled')==='1' && get('origin') && !window.aumEnd) return {url:'tower/',label:'The Tower'};
        if (get('way')==='play' && get('origin') && !window.aumEnd) return {url:'more/',label:'The flame'};
        if (seen.length || get('way') || window.aumEnd || returning) return {url:'read/',label:'All chapters'};
        return null;
    }
    window.journey = {save,complete,destination};
    const home = document.getElementById('resume');
    if (!home) return;
    const returning = !!(get('visited') || get('seen') || get('name') || get('resume'));
    if (enabled()) set('visited','1');
    function refresh() {
        const dest = destination();
        home.hidden = !dest;
        if (dest) {
            home.href = dest.url;
            home.textContent = 'Continue › ' + dest.label;
        }
        const name = (get('name') || '').trim().toUpperCase().slice(0,16);
        const allSeen = list('seen',chapters).length===3;
        const cleared = window.aumEnd?.c==='keep';
        document.documentElement.classList.toggle('embers',enabled() && (cleared || done().length===3));
        window.greeting = !enabled() ? '' : cleared ? 'THE FIRE HOLDS' :
            +get('falls')>=3 && !get('rank') ? 'PERSISTENT, AREN’T YOU?' :
            allSeen && !get('rank') ? 'ONE DOOR REMAINS' :
            done().length===3 ? 'YOU KNOW WHAT I’VE BUILT' :
            name ? 'WELCOME BACK, '+name : (returning || dest) ? 'YOU CAME BACK' : '';
    }
    refresh();
    addEventListener('pageshow',refresh);
    addEventListener('storage',refresh);
    addEventListener('personalchange',refresh);
})();
