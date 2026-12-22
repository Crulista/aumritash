const tools = document.querySelector('#tools');
const search = tools.querySelector('input');
const filters = [...tools.querySelectorAll('button')];
const entries = [...document.querySelectorAll('article[data-project]')];
const count = tools.querySelector('output');
function filter(active = tools.querySelector('[aria-pressed=true]')) {
    for (const button of filters) button.setAttribute('aria-pressed', button === active);
    const query = search.value.trim().toLowerCase();
    let total = 0;
    for (const entry of entries) {
        entry.hidden = (active !== filters[0] && entry.dataset.project !== active.textContent)
            || !entry.textContent.toLowerCase().includes(query);
        if (!entry.hidden) total++;
    }
    count.textContent = total ? total + ' of ' + entries.length + ' achievements' : 'No matches. Try a different project or search term.';
}
for (const button of filters) button.onclick = () => filter(button);
search.oninput = () => filter();
tools.hidden = false;
filter();
window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.hidden || !entries.includes(target)) return;
    search.value = '';
    filter(filters[0]);
    target.scrollIntoView();
});
