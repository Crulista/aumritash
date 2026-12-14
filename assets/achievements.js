(() => {
    const links = [...document.querySelectorAll('[data-badge]')];
    const key = 'aumritash-achievements';
    let seen = new Set();
    function render() {
        try { seen = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
        for (const link of links) {
            const visited = seen.has(link.dataset.badge);
            link.classList.toggle('seen', visited);
            link.querySelector('em').textContent = visited ? '✓ Revisit story →' : 'Read story →';
        }
        document.getElementById('count').textContent = links.filter(l => seen.has(l.dataset.badge)).length + ' / ' + links.length + ' explored';
    }
    for (const link of links) link.addEventListener('click', () => {
        seen.add(link.dataset.badge);
        try { localStorage.setItem(key, JSON.stringify([...seen])); } catch {}
        window.track?.('achievement', link.dataset.badge);
        render();
    });
    addEventListener('pageshow', render);
    render();
})();
