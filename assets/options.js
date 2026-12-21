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
        const nav = document.querySelector('.site-options');
        if (!nav) return;
        let host = nav;
        // The game pages already have an in-game audio switch.
        if (!document.getElementById('sound')) {
            const opener = document.createElement('button');
            opener.type = 'button';
            opener.className = 'settings-open';
            opener.setAttribute('aria-haspopup', 'dialog');
            opener.setAttribute('aria-label', 'Preferences');
            opener.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M0 3h4V1h4v2h10v2H8v2H4V5H0zm0 5h10V6h4v2h4v2h-4v2h-4v-2H0zm0 5h4v-2h4v2h10v2H8v2H4v-2H0z"/></svg>';
            nav.append(opener);
            const dialog = document.createElement('dialog');
            dialog.className = 'preferences';
            dialog.setAttribute('aria-labelledby', 'settingsTitle');
            dialog.innerHTML = '<h2 id="settingsTitle">PREFERENCES</h2><div class="controls"></div><p>Sound applies to the game. Motion controls visual effects. Personalization uses this browser’s nickname and progress. Switch it off to clear reading bookmarks.</p><form method="dialog"><button class="settings-close">Done</button></form>';
            document.body.append(dialog);
            host = dialog.querySelector('.controls');
            opener.onclick = () => dialog.showModal();
            dialog.addEventListener('click', e => {
                if (e.target !== dialog) return;
                const b = dialog.getBoundingClientRect();
                if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
            });
        }
        function toggle(label, on, action) {
            const button = document.createElement('button');
            button.type = 'button';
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
        if (host !== nav) {
            const personal = toggle('Personalization', () => read('aumritash-personal') !== 'off', on => {
                save('aumritash-personal', on ? 'on' : 'off');
                if (!on) {
                    for (const key of ['resume','finished','visited','falls','epilogue']) {
                        try { localStorage.removeItem('aumritash-' + key); } catch {}
                    }
                }
                window.dispatchEvent(new Event('personalchange'));
            });
            addEventListener('storage', personal);
            addEventListener('pageshow', personal);
        }
        const renderMotion = toggle('Motion', () => !window.reducedMotion, on => {
            save('aumritash-motion', on ? 'auto' : 'reduce');
            motion();
        });
        const sync = () => {
            renderMotion();
            const button = host.lastElementChild;
            button.disabled = os.matches;
            button.title = os.matches ? 'Reduced by your device' : 'Toggle decorative motion';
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
