/**
 * Gera as imagens do README: a capa e as pills da stack, em .github/readme/.
 *
 * Uso:
 *     node design/readme/gerar.mjs
 *
 * Precisa do Playwright (já é dependência do projeto), para medir os textos
 * com as fontes reais, e do `pyftsubset` (pip install fonttools brotli),
 * para embutir em cada SVG só os caracteres que ele usa. Assim as imagens
 * saem com Manrope e Nunito Sans sem depender de nada externo.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { ICONS } from './icones.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const output = resolve(root, '.github/readme');
const images = resolve(root, 'resources/images');
const fonts = resolve(root, 'node_modules/@fontsource-variable');
const FONT_FILES = {
    Manrope: `${fonts}/manrope/files/manrope-latin-wght-normal.woff2`,
    'Nunito Sans': `${fonts}/nunito-sans/files/nunito-sans-latin-wght-normal.woff2`,
};

// Pastéis das categorias: fundo e texto do mesmo tom (DESIGN §2.7, D63)
const PASTEL = {
    lavender: { bg: '#DCCBFF', fg: '#56377F' },
    mint: { bg: '#BDEBD9', fg: '#245C48' },
    yellow: { bg: '#FFE69A', fg: '#70520A' },
    pink: { bg: '#FFC9D6', fg: '#8B304B' },
    blue: { bg: '#BFE2FF', fg: '#24527A' },
};

// Cada tecnologia na cor da categoria do he4rt ink a que pertence (as
// categorias iniciais estão na migration de categorias).
const STACK = [
    { category: 'Back-end', color: 'blue', techs: [['PHP 8.4', 'php'], ['Laravel 13', 'laravel'], ['tiptap-php']] },
    {
        category: 'Front-end',
        color: 'lavender',
        techs: [['React 19', 'react'], ['TypeScript', 'typescript'], ['Inertia.js', 'inertia'], ['Tailwind CSS 4', 'tailwind'], ['Tiptap 3'], ['Vite+', 'vite']],
    },
    { category: 'Banco de dados', color: 'yellow', techs: [['MariaDB 11', 'mariadb']] },
    { category: 'Testes', color: 'lavender', techs: [['Pest 5'], ['Vitest', 'vitest'], ['Playwright']] },
    { category: 'DevOps', color: 'pink', techs: [['Docker', 'docker'], ['GitHub Actions', 'githubActions'], ['Cloudflare R2', 'cloudflare']] },
    { category: 'Acessibilidade', color: 'mint', techs: [['WCAG 2.2 AA']] },
];

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = (text) =>
    text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function dataUri(file) {
    const type = file.endsWith('.svg') ? 'image/svg+xml' : `image/${file.split('.').pop()}`;

    return `data:${type};base64,${readFileSync(file).toString('base64')}`;
}

/** A fonte só com os caracteres usados, em base64. */
function fontFace(family, text) {
    const dir = mkdtempSync(join(tmpdir(), 'readme-font-'));
    const file = join(dir, 'font.woff2');
    const chars = [...new Set(`${text} `)].sort().join('');
    execFileSync('pyftsubset', [FONT_FILES[family], `--text=${chars}`, '--flavor=woff2', `--output-file=${file}`]);
    const data = readFileSync(file).toString('base64');
    rmSync(dir, { recursive: true });

    return `@font-face{font-family:'${family}';font-weight:200 1000;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
}

function text(x, y, value, { family = 'Nunito Sans', weight = 400, size, fill, spacing = 0 }) {
    return `<text x="${x}" y="${y}" font-family="'${family}',sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}" letter-spacing="${spacing}">${esc(value)}</text>`;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(
    `<style>${Object.entries(FONT_FILES)
        .map(([family, file]) => `@font-face{font-family:'${family}';font-weight:200 1000;src:url(${dataUri(file)})}`)
        .join('')}</style>`,
);
await page.evaluate(() => Promise.all([document.fonts.load('800 16px Manrope'), document.fonts.load("700 16px 'Nunito Sans'")]));

const measure = (value, font) =>
    page.evaluate(([v, f]) => {
        const context = document.createElement('canvas').getContext('2d');
        context.font = f;

        return context.measureText(v).width;
    }, [value, font]);

/** Uma pill (DESIGN §7.2): pílula com fundo pastel e texto escuro do mesmo tom. */
async function pill(label, color, { icon = null, category = false } = {}) {
    const { bg, fg } = PASTEL[color];
    const [height, size, padding, iconSize] = [36, 15, 15, 16];
    const family = category ? 'Manrope' : 'Nunito Sans';
    const weight = category ? 800 : 700;
    const textWidth = await measure(label, `${weight} ${size}px '${family}'`);
    const offset = padding + (icon ? iconSize + 8 : 0);
    const width = Math.ceil(offset + textWidth + padding);
    const logo = icon
        ? `<path transform="translate(${padding} ${(height - iconSize) / 2}) scale(${iconSize / 24})" fill="${fg}" d="${ICONS[icon]}"/>`
        : '';

    return (
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">` +
        `<style>${fontFace(family, label)}</style>` +
        `<rect width="${width}" height="${height}" rx="${height / 2}" fill="${bg}"/>${logo}` +
        `<text x="${offset}" y="${height / 2}" dominant-baseline="central" font-family="'${family}',sans-serif" font-weight="${weight}" font-size="${size}" fill="${fg}">${esc(label)}</text></svg>`
    );
}

mkdirSync(join(output, 'stack'), { recursive: true });

for (const { category, color, techs } of STACK) {
    writeFileSync(join(output, 'stack', `categoria-${slug(category)}.svg`), await pill(category, color, { category: true }));

    for (const [label, icon] of techs) {
        writeFileSync(join(output, 'stack', `${slug(label)}.svg`), await pill(label, color, { icon }));
    }
}

// A capa, como a de um artigo: selo, logo, chamada, autoria e o mascote
// apresentando, sobre os pastéis da marca (DESIGN §5.1 e §5.3).
{
    const [width, height] = [1600, 720];
    const headline = ['Artigos técnicos da comunidade,', 'revisados antes de ir ao ar.'];
    const author = 'he4rt developers';
    const meta = 'Laravel 13 · React 19 · código aberto';
    const badge = 'Comunidade He4rt';
    const mascot = { width: 560 * (600 / 678), height: 560 };
    const style =
        fontFace('Manrope', headline.join('') + badge) + fontFace('Nunito Sans', author + meta);
    const badgeSvg = (await pill(badge, 'yellow', { category: true })).replace('<svg ', '<svg x="0" y="0" ');
    const body = [
        `<rect width="${width}" height="${height}" rx="56" fill="#EDE4FF"/>`,
        '<circle cx="1290" cy="350" r="290" fill="#DCCBFF"/>',
        '<circle cx="1515" cy="120" r="42" fill="#FFE69A"/>',
        '<circle cx="1015" cy="610" r="26" fill="#FFC9D6"/>',
        '<circle cx="1072" cy="122" r="16" fill="#BFE2FF"/>',
        '<path d="M1470 560 q 22 -26 44 0 t 44 0" stroke="#BDEBD9" stroke-width="14" fill="none" stroke-linecap="round"/>',
        '<path d="M1500 300 l 10 -26 10 26 26 10 -26 10 -10 26 -10 -26 -26 -10z" fill="#A982E8"/>',
        `<g transform="translate(96 92) scale(1.5)">${badgeSvg}</g>`,
        `<image href="${dataUri(`${images}/logo/wordmark-light.svg`)}" x="96" y="180" width="560" height="${(560 * 65) / 310}"/>`,
        text(96, 410, headline[0], { family: 'Manrope', weight: 800, size: 54, fill: '#292638', spacing: -1.1 }),
        text(96, 474, headline[1], { family: 'Manrope', weight: 800, size: 54, fill: '#292638', spacing: -1.1 }),
        '<circle cx="128" cy="590" r="32" fill="#FFFFFF"/>',
        `<image href="${dataUri(`${images}/logo/icon-light.svg`)}" x="110" y="572" width="36" height="${(36 * 65) / 64}"/>`,
        text(180, 580, author, { weight: 800, size: 30, fill: '#292638' }),
        text(180, 618, meta, { weight: 600, size: 26, fill: '#6B6675' }),
        // Sombra no chão, para o mascote parecer apoiado (DESIGN §5.3)
        '<ellipse cx="1290" cy="652" rx="190" ry="21" fill="#56377F" opacity="0.14"/>',
        `<image href="${dataUri(`${images}/mascote/apresentando.webp`)}" x="${1290 - mascot.width / 2}" y="84" width="${mascot.width}" height="${mascot.height}"/>`,
    ].join('');

    writeFileSync(
        join(output, 'capa.svg'),
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="he4rt ink: artigos técnicos da comunidade He4rt, revisados antes de ir ao ar"><style>${style}</style>${body}</svg>`,
    );
}

await browser.close();
console.log(`Imagens do README gravadas em ${output}`);
