// Read the library as data. Never execute source code from an upstream checkout.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { elements, patterns } from './spec-data.mjs';

function extract(source, pattern, label) {
  const match = source.match(pattern);
  assert(match, 'Missing JEOM source declaration: ' + label);
  return match[1];
}
const strings = input => [...input.matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);
const mapPairs = (input, regex) => Object.fromEntries([...input.matchAll(regex)].map(m => [m[1], m[2]]));
const unique = values => Array.from(new Set(values));

function tokensFrom(css, js, read, kotlin) {
  const block = name => extract(css, new RegExp(name + '\\s*\\{([^}]+)\\}'), name);
  const vars = block(':root');
  const colors = input => mapPairs(input, /--jm-([\w-]+):\s*(#[0-9a-f]{6})\b/gi);
  const dark = colors(vars);
  // Variables that the light selector does not override still come from :root.
  const light = {...dark, ...colors(block('\\[data-theme="light"\\]'))};
  assert.deepEqual({...dark, ...colors(block('\\[data-theme="auto"\\]'))}, light, 'Auto/light CSS drift');
  const androidOnly = {};
  for (const [suffix, palette] of [['', light], ['-night', dark]]) {
    const xml = read('android/jeom-ui/src/main/res/values' + suffix + '/jm_colors.xml');
    const android = mapPairs(xml, /<color name="jm_(?!(?:widget|notification)_)(\w+)">([^<]+)<\/color>/g);
    if (!suffix) Object.assign(androidOnly, mapPairs(xml, /<color name="(jm_(?:widget|notification)_\w+)">([^<]+)<\/color>/g));
    assert.equal(Object.keys(android).length, Object.keys(palette).length, 'Palette size mismatch' + suffix);
    for (const [key, value] of Object.entries(palette)) {
      assert.equal(android[key.replaceAll('-', '_')], value, 'Color mismatch: ' + key + suffix);
    }
    assert(palette.accent && palette.control && palette['dot-off']);
  }
  // Home-screen widgets and quick settings previews have a fixed dark palette.
  const widget = colors(block('\\.jm-widget, \\.jm-tile'));
  for (const key of ['bg','text','text-2','dot-off','control','dot-dim','dot-on','accent']) {
    const token = 'jm_widget_' + key.replace('dot-', '').replaceAll('-', '_');
    assert(widget[key] && widget[key] === androidOnly[token], 'Widget color mismatch: ' + token);
  }
  const radius = mapPairs(vars, /--jm-r-(\w+):\s*(\d+px);/g);
  const spaces = mapPairs(vars, /--jm-(\d+):\s*(\d+)px;/g);
  const spacing = Object.values(spaces).map(Number);
  assert(radius.card && radius.field && radius.pill && spacing.length);
  const styles = read('android/jeom-ui/src/main/res/values/jm_styles.xml');
  assert.deepEqual(mapPairs(styles, /<dimen name="jm_space_(\d+)">(\d+)dp<\/dimen>/g), spaces, 'Spacing mismatch');
  for (const [key, size] of Object.entries(mapPairs(styles, /<dimen name="jm_radius_(\w+)">(\d+)dp<\/dimen>/g))) {
    assert.equal(radius[key], size + 'px', 'Radius mismatch: ' + key);
  }
  const dotRatio = Number(extract(js, /RATIO:\s*([\d.]+)/, 'dot ratio'));
  assert.equal(dotRatio, Number(extract(kotlin, /const val RATIO = ([\d.]+)f/, 'Android ratio')));
  const small = js.match(/<\s*(\d+)\s*\?\s*\(SOLID[^?]+\?\s*([\d.]+)\s*:\s*([\d.]+)/);
  assert(small, 'Missing small icon ratio');
  const solidIcons = strings(extract(js, /var SOLID = \[([^\]]+)\]/, 'solid icon list'));
  const androidRatios = kotlin.match(/if \(name in solid\) ([\d.]+)f else ([\d.]+)f/);
  assert(androidRatios, 'Missing Android icon ratios');
  assert.deepEqual(androidRatios.slice(1).map(Number), small.slice(2).map(Number), 'Small icon ratio mismatch');
  assert.equal(Number(extract(kotlin, /drawPitch < dp\(([\d.]+)f\)/, 'small icon threshold')), Number(small[1]));
  assert.deepEqual(strings(extract(kotlin, /val solid = setOf\(([^)]+)\)/, 'Android solid icon list')), solidIcons);
  const pitch = extract(read('README.md'), /간격 단계:\s*([\d ·]+)/, 'pitch scale').match(/\d+/g).map(Number);
  return {
    dark, light, androidOnly, spacing, radius, pitch, dotRatio,
    smallIconThreshold: Number(small[1]), solidIconRatio: Number(small[2]), smallIconRatio: Number(small[3]),
    solidIcons,
    font: extract(vars, /--jm-font:\s*([^;]+)/, 'font'),
    ease: extract(vars, /--jm-ease:\s*([^;]+)/, 'easing'),
  };
}

function customElements(js) {
  const result = new Map();
  // 3.0 also includes compact single-line definitions. Stop at the next top-level statement.
  const defs = [...js.matchAll(/^define\('(jm-[\w-]+)',\s*\[([^\]]*)\]([\s\S]*?)\} \}\);(?=\s*(?:define\(|var |function |Jeom\.|document\.|new |\/\/|\/\*))/gm)];
  const names = [...js.matchAll(/\bdefine\(\s*['"](jm-[\w-]+)['"]/g)].map(m => m[1]);
  assert.deepEqual(defs.map(d => d[1]), names, 'Unsupported JEOM element declaration');
  assert(js.includes("attrs.concat('pitch')"), 'Check common JEOM attributes');
  const eventNames = input => [...input.matchAll(/(?:new (?:Custom)?Event\(|\bfire\(\w+,\s*)'(\w+)'/g)].map(m => m[1]);
  const tellEvents = eventNames(extract(js, /function tell\(([^\n]+)/, 'form event helper'));
  for (const [, name, raw, body] of defs) {
    const attrs = strings(raw);
    // Also include non-observed options read at initialization or in event handlers.
    const reads = [...body.matchAll(/\.(?:num|getAttribute|hasAttribute|list)\('([\w-]+)'/g)]
      .map(m => m[1]).filter(attr => !attr.startsWith('aria-'));
    for (const [, attr] of body.matchAll(/\bwords\(\w+, '([\w-]+)'/g)) reads.push(attr);
    if (body.includes('getAttribute(a)')) {
      for (const [, attr] of body.matchAll(/\bg\('([\w-]+)'/g)) reads.push(attr);
    }
    if (/\b(named|share)\(/.test(body)) reads.push('labels');
    for (const attr of attrs) {
      assert(reads.includes(attr) || (attr === 'disabled' && /\b(off|drag)\(/.test(body)), 'Unused attribute ' + name + '.' + attr);
    }
    attrs.push(...reads);
    if (body.includes('form: function')) attrs.push('name');
    if (body.includes('glide(s,')) attrs.push('grow', 'still');
    const props = strings(body.match(/props:\s*\[([^\]]+)\]/)?.[1] || '');
    for (const [, prop] of body.matchAll(/Object\.defineProperty\(p, '(\w+)'/g)) props.push(prop);
    const methods = [...body.matchAll(/\bp\.(\w+) = function/g)].map(m => m[1]);
    const events = unique([...(body.includes('tell(') ? tellEvents : []), ...eventNames(body)]);
    result.set(name, {kind:'element', name, attrs:unique(attrs), props:unique(props), events, methods});
  }
  assert.deepEqual([...result.keys()].sort(), Object.keys(elements).map(id => 'jm-' + id).sort(),
    'Update spec-data.mjs for added or removed JEOM elements');
  return result;
}

function androidSpec(read, kotlin) {
  const values = 'android/jeom-ui/src/main/res/values/';
  const styles = read(values + 'jm_styles.xml');
  const groups = new Map();
  const enums = new Map();
  for (const [, name, xml] of read(values + 'jm_attrs.xml').matchAll(/<declare-styleable name="(\w+)">([\s\S]*?)<\/declare-styleable>/g)) {
    const attrs = [...xml.matchAll(/<attr name="([^"]+)"/g)].map(m => m[1]);
    for (const [, attr, items] of xml.matchAll(/<attr name="(\w+)" format="enum">([\s\S]*?)<\/attr>/g)) {
      enums.set(name + '.' + attr, [...items.matchAll(/<enum name="(\w+)"/g)].map(m => m[1]));
    }
    for (const attr of attrs) {
      assert(kotlin.includes('R.styleable.' + name + '_' + attr.replace(':','_')), 'Unused Android attribute ' + name + '.' + attr);
    }
    groups.set(name, attrs);
  }
  const views = new Map([...kotlin.matchAll(/^class (Dot\w+) @JvmOverloads constructor\(([^)]*)\)\s*:\s*(\w+)/gm)]
    .filter(m => m[2].includes('AttributeSet')).map(m => [m[1], m[3]]));
  const seen = new Set();
  function describe(info) {
    if (!info) return null;
    const {name, kind, example} = info;
    const attrs = [];
    if (kind === 'view' || (kind === 'kotlin' && views.has(name))) {
      assert(views.has(name), 'Unknown Android view ' + name);
      seen.add(name);
      attrs.push(...(groups.get(name) || []));
      if (['DotView', 'DotLoopView'].includes(views.get(name))) attrs.push(...groups.get('DotView'));
      for (const [, key, value] of example.matchAll(/app:(\w+)="([^"]*)"/g)) {
        assert(attrs.includes(key), name + '.' + key);
        const options = enums.get(name + '.' + key);
        if (options) assert(options.includes(value), 'Unknown Android enum ' + name + '.' + key + '=' + value);
      }
    } else if (kind === 'style' || name.startsWith('ThemeOverlay.')) {
      assert(styles.includes('<style name="' + name + '"'), 'Unknown style ' + name);
    } else {
      assert(new RegExp('\\b(?:class|object) ' + name + '\\b').test(kotlin), 'Unknown Android helper ' + name);
    }
    return {...info, attrs};
  }
  return {describe, check: () => assert.deepEqual(seen, new Set(views.keys()), 'Missing Android view example')};
}

const helpers = {
  'jm-toast': ['toast','icon time sound'],
  'jm-snack': ['snack','icon action onAction time sound'],
  'jm-confirm': ['confirm','title message icon action cancel sound'],
  'jm-transition': ['transition','style target time sound'],
  'jm-render': ['image','pitch colors background ratio'],
  'jm-sound': ['sound','enabled volume play loop stop load map path names']
};

function nativePattern(id, example, css, js, classes) {
  const helper = helpers[id];
  const name = helper ? 'Jeom.' + helper[0] : id === 'jm-tooltip' ? '[data-tip]' : id === 'jm-radio' ? '.jm-check' : '.' + id;
  if (helper) assert(js.includes(name + ' ='), 'Missing Web helper ' + name);
  else assert(css.includes(name), 'Missing selector ' + name);
  for (const [, list] of example.matchAll(/class="([^"]+)"/g)) {
    for (const cls of list.split(' ')) assert(classes.has(cls), 'Unknown CSS class ' + cls);
  }
  const attrs = helper ? helper[1].split(' ') : unique([...example.matchAll(/<[a-z][\w-]*([^>]*)>/g)]
    .flatMap(m => [...m[1].matchAll(/\s([\w-]+)(?:="[^"]*")?/g)].map(a => a[1])));
  const modifiers = [...classes].filter(cls => cls.startsWith(id + '--'));
  return {kind:helper ? 'helper' : 'class', name, attrs, modifiers, example};
}

export function buildSpec(uiDir) {
  const read = name => readFileSync(join(uiDir, name), 'utf8').replaceAll('\r\n','\n');
  const js = read('web/jeom.js'), css = read('web/jeom.css'), sound = read('web/jeom-sound.js');
  const src = 'android/jeom-ui/src/main/java/com/jeom/ui/';
  const kotlin = readdirSync(join(uiDir, src)).filter(f => f.endsWith('.kt')).sort().map(f => read(src + f)).join('\n');
  const version = extract(js, /version:\s*'([^']+)'/, 'version');
  const tokens = tokensFrom(css, js, read, kotlin);
  const icons = JSON.parse(read('tools/icons.json'));
  assert.deepEqual(JSON.parse(extract(js, /\/\*ICONS\*\/(\{[^}]+\})/, 'web icons')), icons, 'Web icons differ from tools/icons.json');
  assert.deepEqual(mapPairs(kotlin, /"([\w-]+)" to "([a-f0-9]{27})"/g), icons, 'Android icon drift');
  const tags = customElements(js), androidApi = androidSpec(read, kotlin);
  const classes = new Set([...css.matchAll(/\.([a-z][\w-]*)/g)].map(m => m[1]));
  const components = [];
  for (const [key, [ko, en, usageKo, usageEn, snippet, info, content='']] of Object.entries({...elements, ...patterns})) {
    const id = 'jm-' + key;
    let web = null;
    if (tags.has(id)) {
      web = {...tags.get(id), example:'<' + id + ' ' + snippet + '>' + content + '</' + id + '>'};
      for (const [, attr] of snippet.matchAll(/(?:^|\s)([\w-]+)(?:="[^"]*")?(?=\s|$)/g)) {
        assert(attr.startsWith('aria-') || attr === 'style' || web.attrs.includes(attr), 'Unknown example attribute ' + id + '.' + attr);
      }
    } else if (snippet !== null) web = nativePattern(id, snippet, css, id === 'jm-sound' ? sound : js, classes);
    assert(web || info, 'No platform example for ' + id);
    for (const [, icon] of (web?.example || '').matchAll(/<jm-icon\b[^>]*\bname="([^"]+)"/g)) {
      assert(Object.hasOwn(icons, icon), 'Unknown icon ' + icon);
    }
    components.push({id, ko, en, usageKo, usageEn, web, android:androidApi.describe(info)});
  }
  androidApi.check();
  return {version, tokens, components, icons:Object.keys(icons)};
}
