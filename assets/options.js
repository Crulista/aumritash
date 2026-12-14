// Shared across the title, reading chapters and games. Use the OS preference by default.
(() => {
    const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
    const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
    const os = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    function motion() {
        window.reducedMotion = os.matches || read('aumritash-motion') === 'reduce';
        root.classList.toggle('less-motion', window.reducedMotion);
        window.dispatchEvent(new Event('motionchange'));
    }
    motion();
    os.addEventListener('change', motion);
    document.addEventListener('DOMContentLoaded', () => {
        const host = document.querySelector('.site-options');
        if (!host) return;
        function toggle(label, on, action) {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', label);
            const render = () => {
                button.setAttribute('aria-pressed', String(on()));
                button.textContent = label + (on() ? ' on' : ' off');
            };
            button.onclick = () => { action(!on()); render(); };
            host.append(button);
            render();
            return render;
        }
        if (!document.getElementById('sound')) {
            const sound = toggle('Sound', () => read('aumritash-music') !== 'off',
                on => save('aumritash-music', on ? 'on' : 'off'));
            addEventListener('pageshow', sound);
            addEventListener('storage', sound);
        }
        const renderMotion = toggle('Motion', () => !window.reducedMotion, on => {
            save('aumritash-motion', on ? 'auto' : 'reduce');
            motion();
        });
        const sync = () => {
            renderMotion();
            const button = host.lastElementChild;
            button.disabled = os.matches;
            button.title = os.matches ? 'Reduced by device settings' : 'Toggle decorative motion';
        };
        addEventListener('motionchange', sync);
        addEventListener('pageshow', motion);
        addEventListener('storage', event => { if (event.key === 'aumritash-motion') motion(); });
        sync();

        const shelf = document.getElementById('shelfView');
        if (!shelf) return;
        function layout(list) {
            document.body.classList.toggle('title-list', list);
            shelf.textContent = list ? 'Shelf view' : 'List view';
        }
        layout(read('aumritash-shelves') === 'list');
        shelf.onclick = () => {
            const list = !document.body.classList.contains('title-list');
            save('aumritash-shelves', list ? 'list' : 'shelf');
            layout(list);
        };
    });
})();
