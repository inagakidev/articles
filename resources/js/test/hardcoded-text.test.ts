import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/*
 * Nenhum texto fixo nas telas (PT/EN): o que a pessoa lê ou o leitor de
 * tela anuncia passa pelo t(). Procura texto entre tags e os atributos
 * aria-label, title, placeholder e alt escritos direto no JSX.
 */

const ROOT = join(__dirname, '..');

/** Pastas geradas ou que não são tela. */
const SKIP = ['routes', 'actions', 'wayfinder', 'test', 'types'];

/** Exceções conferidas: não são texto para traduzir. */
const ALLOWED = new Set([
    // Exemplo de comando no editor da landing
    'php',
    // Começo de endereço no campo de link do editor
    'https://',
    // Tipos genéricos do TypeScript (Promise<…>), não texto
    'Promise',
    'Array',
    'Record',
]);

function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);

        if (statSync(path).isDirectory()) {
            return SKIP.includes(name) ? [] : files(path);
        }

        return path.endsWith('.tsx') && !path.includes('.test.') ? [path] : [];
    });
}

function hardcoded(source: string): string[] {
    const found: string[] = [];

    for (const [, , text] of source.matchAll(
        /\b(aria-label|title|placeholder|alt)="([^"]*[A-Za-zÀ-ú]{2,}[^"]*)"/g,
    )) {
        found.push(text);
    }

    // Texto solto entre tags, sem cara de código
    for (const [, text] of source.matchAll(/>\s*([^<>{}\n]+?)\s*</g)) {
        if (/[A-Za-zÀ-ú]{3,}/.test(text) && !/[=();&?:|]/.test(text)) {
            found.push(text.trim());
        }
    }

    return found.filter((text) => !ALLOWED.has(text));
}

describe('textos das telas', () => {
    it('nenhum texto fixo fora do t()', () => {
        const offenders = files(ROOT).flatMap((path) =>
            hardcoded(readFileSync(path, 'utf8')).map(
                (text) => `${path.replace(ROOT, '')}: ${text}`,
            ),
        );

        expect(offenders).toEqual([]);
    });
});
