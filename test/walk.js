// Runs inside the panel: goes through every menu choice, looking for blanks and spills.
module.exports = async () => {
  const pick = (id, value) => { const s = document.getElementById(id); s.value = value; s.dispatchEvent(new Event('change')); };
  const values = (id) => [...(document.getElementById(id)?.options || [])].filter((o) => o.value && !o.disabled).map((o) => o.value);
  // The version list is built from buttons: open it, show the older ones, and read or press them.
  const versionRows = () => {
    const button = document.getElementById('pick-version');
    if (!button) return [];
    if (button.getAttribute('aria-expanded') === 'false') button.click();
    document.querySelector('#version-list .more')?.click();
    return [...document.querySelectorAll('#version-list button')];
  };
  const wrong = [], first = [];
  let views = 0;
  for (const os of values('pick-os')) {
    pick('pick-os', os);
    for (const kind of values('pick-kind')) {
      pick('pick-kind', kind);
      first.push({ os, kind, tag: document.getElementById('pick-version').value, file: document.querySelector('.file .name')?.textContent }); // what someone sees first
      for (const tag of versionRows().map((b) => b.value)) {
        versionRows().find((b) => b.value === tag).click();
        views++;
        const at = `${os} ${kind} ${tag}`;
        if (!document.querySelector('.file')) wrong.push(`${at}: no files`);
        if (/undefined|NaN|null|\[object/.test([...document.querySelectorAll('.menu .step, .menu .file')].map((e) => e.innerText).join())) wrong.push(`${at}: broken text`);
        if (document.documentElement.scrollWidth > innerWidth) wrong.push(`${at}: too wide`);
      }
    }
  }
  return { views, wrong, first };
};
