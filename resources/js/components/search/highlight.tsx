import { Fragment } from 'react';

/** Termos que ganham destaque: as palavras da busca, sem as de uma letra. */
export function highlightTerms(query: string): string[] {
    return query
        .trim()
        .split(/\s+/)
        .filter((word) => word.length >= 2);
}

function escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * O texto com os termos da busca marcados (D138), para a pessoa ver por que
 * o resultado apareceu. Sem termo, o texto fica como está.
 */
export default function Highlight({
    text,
    terms,
}: {
    text: string;
    terms: string[];
}) {
    if (terms.length === 0) {
        return text;
    }

    const pattern = new RegExp(`(${terms.map(escape).join('|')})`, 'gi');

    return text.split(pattern).map((part, index) =>
        // Com um grupo no split, os trechos achados ficam nas posições ímpares
        index % 2 === 1 ? (
            <mark
                key={index}
                className="rounded-[4px] bg-pastel-yellow px-0.5 text-pastel-yellow-fg"
            >
                {part}
            </mark>
        ) : (
            <Fragment key={index}>{part}</Fragment>
        ),
    );
}
