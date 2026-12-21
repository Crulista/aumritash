// Each story owns its original markup. Move it into the modal only while open.
(() => {
    const $ = id => document.getElementById(id);
    const stories = [...document.querySelectorAll('.story')];
    const dialog = $('reader'), stage = $('rdStage'), index = $('rdIndex');
    const mode = $('rdMode'), next = $('rdNext'), prev = $('rdPrev');
    let current, content, pages, position, continuous = false, start;
    const log = (event, detail) => window.track?.(event, detail);
    const card = story => story.querySelector('.story-card');
    const title = page => page.querySelector('h3')?.textContent || 'Credits';
    const players = new Map();

    function stopVideos() {
        for (const [frame, button] of players) frame.replaceWith(button);
        players.clear();
    }

    stage.addEventListener('click', event => {
        const button = event.target.closest('button.yt');
        if (!button) return;
        stopVideos();
        const frame = document.createElement('iframe');
        frame.className = 'yt';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + button.dataset.id + '?autoplay=1&rel=0';
        frame.title = button.querySelector('.vt').textContent;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        players.set(frame, button);
        button.replaceWith(frame);
        frame.focus();
    });

    function update(i) {
        position = index.selectedIndex = i;
        $('rdCount').textContent = (i + 1) + ' / ' + pages.length;
        prev.disabled = !i;
        next.textContent = i < pages.length - 1 ? 'Next ›' :
            current === stories.at(-1) ? 'Ending ›' : 'Next story ›';
        const key = current.id + '/' + (i + 1);
        window.journey?.save(current.id, i);
        log('work_act', key);
        const url = '#' + current.id + (i ? '/' + (i + 1) : '');
        if (location.hash !== url) history.replaceState(history.state, '', url);
    }

    function show(i) {
        stopVideos();
        pages.forEach((page, n) => {
            page.classList.toggle('on', n === i);
            page.classList.toggle('back', i < position);
        });
        update(i);
        stage.scrollTop = continuous ? pages[i].offsetTop : 0;
    }

    stage.addEventListener('scroll', () => {
        if (!current || !continuous) return;
        const bottom = stage.scrollHeight - stage.clientHeight - stage.scrollTop < 2;
        const i = bottom ? pages.length - 1 :
            pages.findLastIndex(page => page.offsetTop <= stage.scrollTop + 32);
        if (i >= 0 && i !== position) update(i);
    });

    function release() {
        stopVideos();
        log('work_exit', current.id + '/' + (position + 1));
        current.querySelector('.story-body').append(content);
        card(current).setAttribute('aria-expanded', 'false');
        current = null;
    }

    function open(story, i = 0) {
        if (current) release();
        current = story;
        content = story.querySelector('.story-body-inner');
        pages = [...content.children];
        index.replaceChildren(...pages.map((page, n) => new Option((n + 1) + '. ' + title(page), n)));
        $('rdTitle').textContent = story.querySelector('h2').textContent;
        dialog.style.setProperty('--bg', 'url("' + (story.querySelector('img').currentSrc || story.querySelector('img').src) + '")');
        stage.replaceChildren(content);
        card(story).setAttribute('aria-expanded', 'true');
        document.body.classList.add('reading');
        if (!dialog.open) dialog.showModal();
        $('rdClose').focus({preventScroll:true});
        log('work_open', story.id);
        show(Math.min(i, pages.length - 1));
    }

    function sync() {
        const [id, act] = location.hash.slice(1).split('/');
        const story = stories.find(s => s.id === id);
        if (story) open(story, /^[1-9]\d*$/.test(act) ? Number(act) - 1 : 0);
        else if (current) {
            const trigger = card(current);
            release();
            dialog.close();
            document.body.classList.remove('reading');
            trigger.focus({preventScroll:true});
            trigger.scrollIntoView({block:'nearest', behavior:'instant'});
        }
    }

    function close() {
        if (history.state?.fromWork) return history.back();
        history.replaceState(null, '', location.pathname + location.search);
        sync();
    }

    function turn(delta) {
        const i = position + delta;
        if (i < 0) return;
        if (i < pages.length) return show(i);
        window.journey?.complete(current.id);
        log('work_complete', current.id);
        const following = stories[stories.indexOf(current) + 1];
        if (following) open(following);
        else location.assign('../present/');
    }

    const records = {
        'leagues/4':'traffic', 'leagues/5':'bot', 'leagues/8':'events',
        'leagues/10':'partnerships', 'captainside/4':'revenue', 'captainside/6':'reddit'
    };
    stories.forEach(story => {
        const box = story.querySelector('.story-body-inner');
        [...box.querySelectorAll('.act')].forEach((act, i) => {
            const record = records[story.id + '/' + (i + 1)];
            if (!record) return;
            const link = document.createElement('a');
            link.className = 'record-link';
            link.href = '../vault/#' + record;
            link.textContent = 'View sources and context →';
            act.querySelector('div').append(link);
        });
        const extras = [...box.children].filter(el => !el.matches('.act'));
        if (extras.length) {
            const credits = document.createElement('div');
            credits.className = 'credits';
            credits.append(...extras);
            box.append(credits);
        }
        const trigger = card(story);
        trigger.onclick = () => {
            history.pushState({fromWork:true}, '', '#' + story.id);
            open(story);
        };
        trigger.onkeydown = e => {
            if (['Enter',' '].includes(e.key)) { e.preventDefault(); trigger.click(); }
        };
    });
    $('rdClose').onclick = close;
    dialog.oncancel = e => { e.preventDefault(); close(); };
    prev.onclick = () => turn(-1);
    next.onclick = () => turn(1);
    index.onchange = () => show(index.selectedIndex);
    mode.onclick = () => {
        continuous = !continuous;
        mode.setAttribute('aria-pressed', continuous);
        mode.textContent = continuous ? 'Page view' : 'Read all';
        dialog.classList.toggle('continuous', continuous);
        log('work_mode', continuous ? 'continuous' : 'pages');
        show(position);
    };
    dialog.onkeydown = e => {
        if (e.target === index || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            turn(e.key === 'ArrowRight' ? 1 : -1);
        }
    };
    stage.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
    stage.ontouchend = e => {
        if (!start || continuous || e.touches.length) return;
        const end = e.changedTouches[0], dx = end.clientX - start.clientX;
        if (Math.abs(dx) > Math.max(65, 1.7 * Math.abs(end.clientY - start.clientY))) turn(dx < 0 ? 1 : -1);
    };
    document.addEventListener('click', e => {
        const link = e.target.closest('[data-action]');
        if (link) log('work_link', link.dataset.action);
    });
    const projects = document.querySelector('.projects');
    const buttons = [...projects.querySelectorAll('button')];
    const toggle = $('postToggle');
    const post = $('post');
    function showPost(open) {
        post.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Close post ↑' : 'Read my post ↓';
        post.replaceChildren();
        if (!open) return;
        const frame = document.createElement('iframe');
        frame.title = 'Aumritash Maitra on reaching 100K weekly visitors on r/CaptainSide';
        frame.src = 'https://www.linkedin.com/embed/feed/update/urn:li:share:7438631379690676224';
        post.append(frame);
        post.scrollIntoView({block:'nearest'});
    }
    toggle.hidden = false;
    toggle.onclick = () => showPost(post.hidden);
    function selectProject(active) {
        if (active !== buttons[0]) showPost(false);
        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(active === button));
            $(button.getAttribute('aria-controls')).hidden = active !== button;
        }
    }
    for (const button of buttons) button.onclick = () => selectProject(button);
    selectProject(buttons[0]);
    projects.hidden = false;

    document.querySelector('.results').addEventListener('click', e => {
        const link = e.target.closest('a[href^="#"]');
        if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        history.pushState({fromWork:true}, '', link.hash);
        sync();
    });
    addEventListener('popstate', sync);
    sync();
})();
