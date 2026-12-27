// Run after each transition, including late updates. Scope to authored surfaces.
// Pass a Playwright Page or Frame and an optional root selector.
export async function checkRenderedCopy(page, state, root = 'body') {
  const scope = page.locator(root);
  const {hits, width} = await scope.evaluate(node => {
    const bad = String.fromCodePoint(0xb7);
    const found = [];
    function check(element, field, value) {
      if (!value?.includes(bad)) return;
      const lang = element.closest('[lang]')?.lang || 'und';
      const name = element.id ? '#' + element.id : element.localName;
      found.push([lang, name, field].join(' '));
    }
    for (const el of [node, ...node.querySelectorAll('*')]) {
      if (el.matches('script, style, template, noscript')) continue;
      for (const child of el.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) check(el, 'text', child.data);
      }
      for (const field of ['title','alt','placeholder','aria-label','aria-description',
                           'aria-valuetext','aria-roledescription','label']) {
        check(el, field, el.getAttribute(field));
      }
      if (el.matches('input, textarea, output')) check(el, 'value', el.value);
      for (const part of ['::before','::after','::marker']) {
        check(el, part, getComputedStyle(el, part).content);
      }
    }
    return {hits:found, width:innerWidth};
  });
  // Include computed names from referenced labels outside the selected subtree.
  if (!hits.length && (await scope.ariaSnapshot()).includes(String.fromCodePoint(0xb7))) {
    hits.push((await page.locator('html').getAttribute('lang') || 'und') + ' ' + root + ' accessibility tree');
  }
  if (hits.length) {
    throw new Error('U+00B7 blocks delivery at ' + state + ' (' + width +
      'px) ' + hits.join(', '));
  }
}
