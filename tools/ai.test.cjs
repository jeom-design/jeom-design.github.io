// Run from a clean site checkout with node --test tools/ai.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join, posix} = require('node:path');
const bytes = file => readFileSync(join(__dirname, '..', file));
const read = file => bytes(file).toString().replaceAll('\r\n', '\n');
const spec = JSON.parse(read('scripts/ai-data.js').match(/^window\.JEOM_SPEC = (.+);$/m)[1]);
const {prompt, fullText} = require('../scripts/ai-core.js')(spec);
const {version, revision, components, icons, sounds, tokens, base} = spec;
const source = 'https://github.com/jeom-design/jeom-ui/tree/' + revision;
const platforms = ['web', 'android', 'design'];
const languages = ['ko', 'en'];
const guides = ['AGENTS.md', 'CLAUDE.md', 'jeom-ui.mdc', 'jeom-ui-skill.zip'];
const ids = text => [...text.matchAll(/^### (jm-[\w-]+) /gm)].map(m => m[1]);

test('browser data, public JSON, guides and bilingual references agree', () => {
  assert.deepEqual(JSON.parse(read('components.json')), {version, revision, source, components, icons, sounds});
  const groups = JSON.parse(read('scripts/icon-groups.js').match(/^window\.JEOM_ICON_GROUPS = (.+);$/m)[1]);
  assert.deepEqual(Object.values(groups).flatMap(group=>Object.keys(group)).sort(),[...icons].sort());
  assert.deepEqual(JSON.parse(read('design-tokens.json')), {version, revision, source, ...tokens});
  assert.equal(new Set(components.map(c => c.id)).size, components.length);
  assert.equal(new Set(icons).size, icons.length);
  const index = read('llms.txt');
  assert(index.includes(source + '/android/jeom-ui)'));
  for (const [, url] of index.matchAll(/\]\((https:[^)]+)\)/g)) {
    if (url.startsWith(base)) assert(bytes(url.slice(base.length)).length, url);
  }
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'jeom-ui.mdc', 'SKILL.md']) {
    const guide = read(file);
    assert(guide.includes(source + '/web/sound/ogg)'), file);
    assert(guide.includes(source + '/android/jeom-ui)'), file);
  }
  for (const lang of languages) {
    const file = lang === 'ko' ? 'llms-full.ko.txt' : 'llms-full.txt';
    assert(index.includes(base + file));
    assert(read(file) === fullText(lang), 'Regenerate ' + file);
  }
});

test('every prompt option preserves the task and selects the right content', () => {
  const task = '주간 활동\nShow <7 days> & totals';
  const seen = new Set();
  for (const platform of platforms) for (const lang of languages) for (const theme of ['dark','light','auto'])
    for (const mode of ['quick','full','agent']) for (const project of ['new','existing']) {
      const text = prompt({platform, lang, theme, mode, project, task});
      const label = [platform, lang, theme, mode, project].join('/');
      assert(!seen.has(text), label);
      seen.add(text);
      for (const part of [task, source, 'MIT', 'OFL', lang === 'ko' ? '디자인 규칙' : 'Design rules']) {
        assert(text.includes(part), label + ' missing ' + part);
      }
      for (const palette of ['dark','light']) {
        assert.equal(text.includes('bg=' + tokens[palette].bg), theme === palette || theme === 'auto', label);
      }
      assert.equal(text.includes('data-theme="' + theme + '"'), platform === 'web', label);
      assert.equal(text.includes('include(":jeom-ui")'), platform === 'android', label);
      if (platform === 'android') assert(text.includes('web/sound/ogg/'), label);
      for (const file of guides) assert.equal(text.includes(base + file), mode === 'agent', label);
      const available = components.filter(c => platform === 'design' || c[platform]);
      if (mode === 'full') assert.deepEqual(ids(text), available.map(c => c.id), label);
      else assert(ids(text).length < available.length, label);
    }
});

test('component prompts isolate one supported example and reject unknown APIs', () => {
  assert.throws(() => prompt({component:'jm-not-a-component'}), /Unsupported/);
  for (const item of components) for (const platform of platforms) for (const lang of languages) {
    const render = () => prompt({component:item.id, platform, lang});
    if (platform !== 'design' && !item[platform]) {
      assert.throws(render, /Unsupported/);
      continue;
    }
    const text = render();
    assert.deepEqual(ids(text), [item.id]);
    assert(text.includes(item[lang]) && text.includes(lang === 'ko' ? item.usageKo : item.usageEn));
    for (const key of ['web','android']) {
      if (item[key]) assert.equal(text.includes(item[key].example), key === platform, item.id + '/' + platform);
    }
  }
});

test('offline skill contains current references, runtime and license notices', () => {
  // zip.mjs emits uncompressed ZIP32 entries without data descriptors.
  const zip = bytes('jeom-ui-skill.zip'), files = new Map();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    assert.equal(zip.readUInt16LE(offset + 8), 0);
    const nameEnd = offset + 30 + zip.readUInt16LE(offset + 26);
    const name = zip.toString('utf8', offset + 30, nameEnd);
    assert.match(name, /^jeom-ui\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*$/);
    const start = nameEnd + zip.readUInt16LE(offset + 28);
    offset = start + zip.readUInt32LE(offset + 18);
    files.set(name.slice('jeom-ui/'.length), zip.subarray(start, offset));
  }
  assert.equal(zip.readUInt32LE(offset), 0x02014b50);
  assert.equal(zip.readUInt16LE(zip.length - 12), files.size);
  assert(files.get('SKILL.md').toString().includes('references/jeom-ui.json'));
  assert(files.get('SKILL.md').toString().includes('assets/web/sound/ogg/'));
  const paths = [...files.keys()];
  for (const name of paths.filter(path => path.endsWith('.md'))) {
    for (const [, href] of files.get(name).toString().matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(href)) continue;
      const target = posix.join(posix.dirname(name), href.split('#')[0]).replace(/\/$/, '');
      assert(files.has(target) || paths.some(path => path.startsWith(target + '/')), name + ' → ' + href);
    }
  }
  assert.deepEqual(JSON.parse(files.get('references/jeom-ui.json')), spec);
  for (const lang of languages) assert(files.get('references/' + lang + '.txt').toString() === fullText(lang));
  assert(sounds.length && new Set(sounds).size === sounds.length);
  for (const sound of sounds) {
    const long = /^(ring|alarm)_/.test(sound);
    const id = (long || sound.startsWith('noti_') ? 'jeom_' : 'jeom_fx_') + sound;
    for (const ext of ['ogg','wav']) {
      const file = 'web/sound/' + ext + '/' + id + '.' + ext;
      assert(files.get('assets/' + file)?.equals(bytes('assets/jeom-ui/' + file)), file);
    }
    const android = 'assets/android/jeom-ui/src/main/res/raw/' + id + '.ogg';
    if (long) assert(!files.has(android), 'Ringtones and alarms are optional: ' + id);
    else assert(files.get(android)?.equals(files.get('assets/web/sound/ogg/' + id + '.ogg')), id);
  }
  for (const file of ['jeom.css','jeom.js','jeom-hangul.js','jeom-sound.js','licenses.txt']) {
    assert(files.get('assets/web/' + file).toString() === read('assets/jeom-ui/web/' + file), file);
  }
  for (const file of ['LICENSE','LICENSES/OFL-1.1-Galmuri.txt','THIRD_PARTY_NOTICES.md',
    'android/jeom-ui/build.gradle.kts','android/jeom-ui/src/main/res/raw/jeom_licenses.txt']) {
    assert(files.get('assets/' + file)?.length, file);
  }
});
