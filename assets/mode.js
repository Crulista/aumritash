// Which way the visitor chose to see the place (localStorage 'aumritash-way', set on the title screen): 'play'
// walks the 3D flame, 'read' uses the Read hub. On a chapter page this points the way back at the right place.
// Someone who never chose and never lit the flame (they came straight from a search or a shared link) is a reader.
(() => {
    let way = null, kindled = false;
    try { way = localStorage.getItem('aumritash-way'); kindled = localStorage.getItem('aumritash-kindled') === '1'; } catch (e) {}
    if (!(way === 'read' || (!way && !kindled))) return;
    document.documentElement.classList.add('read-mode');
    const fix = () => document.querySelectorAll('a[href="../more/"]').forEach(a => {
        a.href = '../read/';
        a.textContent = /^\s*</.test(a.textContent) || a.classList.contains('small') ? '< All chapters' : 'All chapters >';
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();
