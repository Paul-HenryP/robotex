import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const first = 'https://example.com/posts.xml';
const second = 'https://example.com/pages.xml';

function generate(t, sitemap) {
    const cwd = mkdtempSync(join(tmpdir(), 'robotex-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    writeFileSync(join(cwd, 'robotex.json'), JSON.stringify({ sitemap }));
    writeFileSync(join(cwd, 'sitemap.xml'), '');

    // Run the real CLI without downloading the community list.
    const cli = new URL('../cli.js', import.meta.url);
    execFileSync(process.execPath, ['-e', `
        globalThis.fetch = async () => ({ ok: true, text: async () => '' });
        import(${JSON.stringify(cli.href)});
    `], { cwd });
    return readFileSync(join(cwd, 'robots.txt'), 'utf8').match(/^Sitemap: .*$/gm);
}

test('one directive per URL in configuration order', t => {
    assert.deepEqual(generate(t, [first, second]), [`Sitemap: ${first}`, `Sitemap: ${second}`]);
});

test('a single URL still overrides discovery', t => {
    assert.deepEqual(generate(t, first), [`Sitemap: ${first}`]);
});

test('an empty array falls back to local discovery', t => {
    assert.deepEqual(generate(t, []), ['Sitemap: https://YOUR-DOMAIN.com/sitemap.xml']);
});

test('ignore blank and non-string entries', t => {
    assert.deepEqual(generate(t, [null, ' ', first, 3]), [`Sitemap: ${first}`]);
});
