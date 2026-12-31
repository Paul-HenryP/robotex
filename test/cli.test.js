import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
const marker = '# --- Community AI Bot Blocklist ---\n';

function generate(t, community, config, ...args) {
    const cwd = mkdtempSync(join(tmpdir(), 'robotex-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    if (config) writeFileSync(join(cwd, 'robotex.json'), JSON.stringify(config));
    // Exercise the real CLI in a fresh process without contacting GitHub.
    writeFileSync(join(cwd, 'fetch.cjs'),
        'globalThis.fetch = async () => new Response(' + JSON.stringify(community) + ');');
    const stdout = execFileSync(process.execPath, ['--require', './fetch.cjs', cli, ...args],
        { cwd, encoding: 'utf8' });
    const output = join(cwd, 'robots.txt');
    if (args.includes('--dry-run')) {
        assert.equal(existsSync(output), false);
        return stdout;
    }
    return readFileSync(output, 'utf8');
}

test('only the matching agent is removed from a shared blocklist group', t => {
    const list = 'User-agent: ClaudeBot\nUser-agent: ClaudeBot-Other\nDisallow: /\n';
    const output = generate(t, list, { allowBots: ['ClaudeBot'], blockBots: ['LocalBot'] });
    assert.ok(output.includes('User-agent: ClaudeBot\nAllow: /\n'));
    assert.ok(output.includes('User-agent: LocalBot\nDisallow: /\n'));
    assert.equal(output.split(marker)[1], 'User-agent: ClaudeBot-Other\nDisallow: /\n');
});

test('a removed group leaves no rules behind for a neighbouring group', t => {
    const before = 'User-agent: First\nDisallow: /one\n';
    const group = 'User-agent: Alpha\nUser-agent: Beta\nAllow: /public\nDisallow: /\n';
    const after = 'Sitemap: https://example.org/map.xml\nUser-agent: Last\nDisallow: /two\n';
    const output = generate(t, before + group + after, { allowBots: ['Alpha', 'Beta'] });
    assert.equal(output.split(marker)[1], before + after);
});

test('agent matching ignores case, spacing and inline comments across groups', t => {
    const list = 'User-agent: Other\r\n# shared\r\n\r\n  USER-AGENT : cLaUdEbOt # allowed\r\n'
        + 'Disallow: /first\r\nUser-agent: ClaudeBot\r\nDisallow: /second';
    const output = generate(t, list, { allowBots: ['ClaudeBot'] });
    assert.equal(output.split(marker)[1],
        'User-agent: Other\r\n# shared\r\n\r\nDisallow: /first\r\n');
});

test('without an allowlist the downloaded text is unchanged', t => {
    const list = '# original\r\nUser-agent: *\r\nDisallow: /test';
    assert.equal(generate(t, list).split(marker)[1], list);
});

test('allowing all listed agents removes their shared rules but preserves global records', t => {
    const list = 'User-agent: Alpha\rUser-agent: Beta\rCrawl-delay: 5\rDisallow: /\r'
        + 'Sitemap: https://example.org/site.xml';
    const output = generate(t, list, { allowBots: ['Alpha', 'Beta'] });
    assert.equal(output.split(marker)[1], 'Sitemap: https://example.org/site.xml');
});

test('dry runs show the same filtered list without writing a file', t => {
    const list = 'User-agent: Alpha\nDisallow: /\nUser-agent: Beta\nDisallow: /private\n';
    const preview = generate(t, list, { allowBots: ['Alpha'] }, '--dry-run');
    assert.ok(preview.includes('User-agent: Alpha\nAllow: /\n'));
    assert.ok(preview.includes(marker + 'User-agent: Beta\nDisallow: /private\n'));
    assert.equal(preview.match(/User-agent: Alpha/g).length, 1);
});
