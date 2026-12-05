/** Tipos e regras comuns aos comentários da leitura (D88). */
import type { Dates } from '@/lib/dates';
import type { Locale } from '@/lib/i18n';
import type { PastelTone } from '@/types';

export type CommentNode = {
    id: number;
    body: string;
    depth: number;
    createdAt: string | null;
    edited: boolean;
    author: {
        name: string;
        username: string;
        avatar: string | null;
        color?: PastelTone | null;
    };
    isArticleAuthor: boolean;
    own: boolean;
    likes: { count: number; liked: boolean };
    can: {
        like: boolean;
        reply: boolean;
        edit: boolean;
        delete: boolean;
        moderate: boolean;
        report: boolean;
    };
    /** Quem lê já denunciou e a denúncia está em análise (RF-167). */
    reported: boolean;
    replies: CommentNode[];
};

export type CommentsData = {
    total: number;
    items: CommentNode[];
    /** Página da conversa, de 5 comentários de primeiro nível cada (D88). */
    page: number;
    lastPage: number;
    canComment: boolean;
    maxLength: number;
};

/** As props que a leitura recarrega depois de mexer nos comentários. */
export const RELOAD = ['comments'];

/** A árvore em ordem de leitura, cada um com o próprio nível. */
export function flatten(nodes: CommentNode[]): CommentNode[] {
    return nodes.flatMap((node) => [node, ...flatten(node.replies)]);
}

/** Quantas respostas estão abaixo do comentário, em todos os níveis. */
export function countReplies(node: CommentNode): number {
    return flatten(node.replies).length;
}

/**
 * Quem respondeu abaixo do comentário, sem repetir, até três: os avatares
 * de "Mostrar respostas" quando o ramo está recolhido.
 */
export function replyAuthors(node: CommentNode): CommentNode['author'][] {
    const seen = new Map<string, CommentNode['author']>();

    for (const reply of flatten(node.replies)) {
        if (!seen.has(reply.author.username)) {
            seen.set(reply.author.username, reply.author);
        }
    }

    return [...seen.values()].slice(0, 3);
}

/** A partir de quanto do limite o contador aparece. */
export const COUNTER_FROM = 0.9;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** "agora", "há 5 minutos", "ontem"; depois de uma semana, "14 nov". */
export function when(
    iso: string,
    locale: Locale,
    { relative, shortDate }: Pick<Dates, 'relative' | 'shortDate'>,
): string {
    return Date.now() - new Date(iso).getTime() < WEEK_MS
        ? relative(iso, locale)
        : shortDate(iso, locale);
}
