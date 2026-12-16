const byId = id => document.getElementById(id);
const size = byId('size'), icon = byId('icon'), label = byId('label');
const languages = ['HTML', 'CSS', 'JavaScript'];
let language = 'HTML';
const css = document.createElement('style');
document.head.append(css);
const fontUrl = 'https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_TknNSg.ttf';
const escapeHtml = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function snippets(v, caption, local = false) {
  const key = 'ob-' + v.size.toLowerCase() + '-' + (v.icon === 'Icon' ? 'icon' : 'no-icon');
  const face = "@font-face {\n  font-family: 'Plus Jakarta Sans';\n  font-weight: 700;\n  font-display: swap;\n  src: url('" + (local ? 'button-bold.ttf' : fontUrl) + "') format('truetype');\n}";
  const selector = '.' + key;
  const rules = [
    'display: inline-flex', 'align-items: center', 'justify-content: center',
    'gap: ' + (v.pencil ? 12 : 0) + 'px', 'padding: 12px 20px', 'box-sizing: border-box',
    'border: 0', 'border-radius: 6px','background: ' + v.fill, 'color: #fcfcfc',
    "font: 700 16px/24px 'Plus Jakarta Sans', sans-serif", 'cursor: pointer'
  ];
  const ring = v.ring ? '\n' + selector + ' {\n  margin: 2px;\n  outline: 2px solid ' + v.fill + ';\n  outline-offset: 2px;\n}' : '';
  const sheet = face + '\n\n' + selector + ' {\n  ' + rules.join(';\n  ') + ';\n}' + ring + '\n' + selector + ':focus-visible {\n  outline: 3px solid #225f99;\n  outline-offset: 4px;\n}';
  const html = '<button type="button" class="ob-button ' + key + '">\n' + (v.pencil ? '  '+pencil+'\n' : '') + '  <span>' + escapeHtml(caption) + '</span>\n</button>';
  const js = "// Run once after the HTML is loaded.\ndocument.addEventListener('click', event => {\n  const button = event.target.closest('" + selector + "');\n  if (button) {\n    button.dispatchEvent(new CustomEvent('orange:activate', { bubbles: true }));\n  }\n});";
  return {HTML:html,CSS:sheet,JavaScript:js};
}
function current() { return variants.find(v => v.size === size.value && v.icon === icon.value); }
function updateCode() {
  byId('code').textContent = snippets(current(), label.value.trim() || 'Button text')[language];
  for (const tab of byId('tabs').children) tab.setAttribute('aria-pressed', String(tab.textContent === language));
  byId('copyStatus').textContent = '';
}
function render() {
  const v = current();
  const source = snippets(v, label.value.trim() || 'Button text', true);
  css.textContent = source.CSS;
  byId('sample').innerHTML = source.HTML;
  byId('measurement').textContent = v.width + ' × ' + v.height + ' px in Figma';
  byId('spec').textContent = 'Fill ' + v.fill.toUpperCase() + '  ·  ' + (v.pencil ? '20 px pencil' : 'Text only') + '  ·  ' + (v.ring ? '2 px outer stroke' : '6 px radius');
  byId('action').textContent = '';
  for (const [i, card] of [...byId('gallery').children].entries()) card.setAttribute('aria-pressed', String(variants[i] === v));
  updateCode();
}
for (const name of languages) {
  const tab = document.createElement('button');
  tab.textContent = name;
  tab.onclick = () => { language = name; updateCode(); };
  byId('tabs').append(tab);
}
for (const v of variants) {
  const card = document.createElement('button');
  card.className = 'card';
  const swatch = document.createElement('span'), title = document.createElement('strong'), detail = document.createElement('small');
  swatch.className = 'chip'; swatch.style.backgroundColor = v.fill;
  title.textContent = v.size + ' / ' + v.icon;
  detail.textContent = v.width + ' × ' + v.height + ' · ' + (v.pencil ? 'Pencil' : 'Text only');
  card.append(swatch, title, detail);
  card.onclick = () => { size.value=v.size; icon.value=v.icon; render(); byId('sample').querySelector('button').focus(); };
  byId('gallery').append(card);
}
size.onchange = icon.onchange = label.oninput = render;
let clicks = 0;
byId('sample').addEventListener('click', e => {
  if (e.target.closest('button')) byId('action').textContent = 'Button activated · ' + (++clicks);
});
byId('copy').onclick = async () => {
  const code = byId('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    byId('copyStatus').textContent = language + ' copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    byId('copyStatus').textContent = document.execCommand('copy') ? language + ' copied.' : 'Code selected. Press Ctrl+C or ⌘C to copy.';
  }
};
render();
