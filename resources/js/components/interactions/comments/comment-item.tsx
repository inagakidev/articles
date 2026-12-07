import { Link } from '@inertiajs/react';
import {
    Flag,
    Minus,
    MoreHorizontal,
    Pencil,
    Reply,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import LikeButton from '@/components/interactions/like-button';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import UserAvatar, { toneOf } from '@/components/ui/user-avatar';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { store as likeComment } from '@/routes/likes/comment';
import { show as profile } from '@/routes/profiles';
import CommentForm from '@/components/interactions/comments/comment-form';
import EditForm from '@/components/interactions/comments/edit-form';
import {
    RELOAD,
    countReplies,
    replyAuthors,
    when,
} from '@/components/interactions/comments/shared';
import type { CommentNode } from '@/components/interactions/comments/shared';
import type { PastelTone } from '@/types';

/** O que a conversa inteira compartilha: quem está respondendo, editando etc. */
export type ThreadState = {
    articleId: number;
    maxLength: number;
    replying: number | null;
    editing: number | null;
    fresh: number | null;
    onPosted: (id: number) => void;
    onReply: (id: number | null) => void;
    onEdit: (id: number | null) => void;
    onDelete: (comment: CommentNode) => void;
    onModerate: (comment: CommentNode) => void;
    onReport: (comment: CommentNode) => void;
};

/** A cor da pessoa e a de quem ela respondeu, para as linhas da trilha. */
function lineColors(tone: PastelTone, parent: PastelTone | null) {
    return {
        '--c': `var(--color-pastel-${tone})`,
        '--cf': `var(--color-pastel-${tone}-fg)`,
        '--p': `var(--color-pastel-${parent ?? tone})`,
    } as CSSProperties;
}

/** As peças da trilha de uma resposta: a curva e, na última, o corte do tronco. */
function Joint({ cut }: { cut: boolean }) {
    return (
        <>
            <span aria-hidden="true" className="thread-elbow" />
            {cut && <span aria-hidden="true" className="thread-mask" />}
        </>
    );
}

/**
 * Um comentário e as respostas abaixo dele (prancha "Comentários · 4 ·
 * Trilha colorida interligada", D118). Quem tem respostas ganha um tronco na
 * própria cor, com o botão de recolher; cada resposta se liga a ele por uma
 * curva na cor de quem foi respondido. Recolhido, o ramo vira "Mostrar N
 * respostas", com quem respondeu.
 */
export default function CommentItem({
    comment,
    parent = null,
    spine = false,
    cut = false,
    thread,
}: {
    comment: CommentNode;
    /** Cor de quem foi respondido; sem ela, é de primeiro nível. */
    parent?: PastelTone | null;
    /** De primeiro nível e com outro abaixo: a linha segue até ele. */
    spine?: boolean;
    /** Última resposta do ramo: o tronco de cima termina nela. */
    cut?: boolean;
    thread: ThreadState;
}) {
    const { t, tc, locale } = useTranslation();
    const dates = useDates();
    const [collapsed, setCollapsed] = useState(false);
    const tone = toneOf(comment.author);
    const replying = thread.replying === comment.id;
    const editing = thread.editing === comment.id;
    const total = countReplies(comment);
    // Responder abre o ramo, mesmo recolhido
    const open = (!collapsed && comment.replies.length > 0) || replying;
    const hasMenu =
        comment.can.edit ||
        comment.can.delete ||
        comment.can.moderate ||
        comment.can.report;
    const onEdit = (value: boolean) => thread.onEdit(value ? comment.id : null);
    const onDelete = () => thread.onDelete(comment);
    const onModerate = () => thread.onModerate(comment);
    const onReport = () => thread.onReport(comment);

    return (
        <li
            id={`comentario-${comment.id}`}
            data-tone={tone}
            data-parent-tone={parent ?? undefined}
            style={lineColors(tone, parent)}
            className={cn(
                'thread-item rounded-xl',
                thread.fresh === comment.id && 'comment-new',
            )}
        >
            {spine && <span aria-hidden="true" className="thread-spine" />}
            {parent && <Joint cut={cut} />}
            {open && (
                <>
                    <span aria-hidden="true" className="thread-trunk" />
                    {total > 0 && (
                        <button
                            type="button"
                            className="thread-node touch-target"
                            aria-expanded="true"
                            aria-label={tc('comments.collapse', total, {
                                name: comment.author.name,
                            })}
                            onClick={() => {
                                setCollapsed(true);

                                if (replying) {
                                    thread.onReply(null);
                                }
                            }}
                        >
                            <Minus
                                aria-hidden="true"
                                className="size-3.5"
                                strokeWidth={3}
                            />
                        </button>
                    )}
                </>
            )}
            <UserAvatar
                name={comment.author.name}
                avatar={comment.author.avatar}
                color={comment.author.color}
                ring
                className="relative z-1 size-11 text-[0.9375rem] ring-[3px] ring-offset-[3px]"
            />
            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={profile({
                            username: comment.author.username,
                        })}
                        className="font-display text-[0.9375rem] font-extrabold hover:underline"
                    >
                        {comment.author.name}
                    </Link>
                    {comment.isArticleAuthor && (
                        <span className="rounded-full bg-surface-selected px-2 py-0.5 text-badge font-bold text-text-on-selected">
                            {t('comments.badge_author')}
                        </span>
                    )}
                    {comment.own && (
                        <span className="rounded-full bg-surface-selected px-2 py-0.5 text-badge font-bold text-text-on-selected">
                            {t('comments.badge_you')}
                        </span>
                    )}
                    {comment.createdAt && (
                        <span className="text-caption text-text-secondary">
                            ·{' '}
                            <time
                                dateTime={comment.createdAt}
                                title={new Date(
                                    comment.createdAt,
                                ).toLocaleString(locale.replace('_', '-'), {
                                    timeZone: dates.timeZone,
                                })}
                            >
                                {when(comment.createdAt, locale, dates)}
                            </time>
                            {comment.edited && ` · ${t('comments.edited')}`}
                        </span>
                    )}
                </div>

                {editing ? (
                    <div className="mt-1.5">
                        <EditForm
                            comment={comment}
                            maxLength={thread.maxLength}
                            onDone={() => onEdit(false)}
                        />
                    </div>
                ) : (
                    <p className="mt-1.5 text-body leading-[1.625rem] break-words whitespace-pre-line">
                        {comment.body}
                    </p>
                )}

                {!editing && (
                    <div className="mt-1.5 -ml-2.5 flex items-center gap-1">
                        <LikeButton
                            count={comment.likes.count}
                            liked={comment.likes.liked}
                            canLike={comment.can.like}
                            url={likeComment(comment.id).url}
                            reload={RELOAD}
                            label={t('likes.comment')}
                            ownHint={
                                comment.own ? t('likes.own_comment') : undefined
                            }
                            size="sm"
                        />
                        {comment.can.reply && (
                            <Button
                                type="button"
                                variant="subtle"
                                size="sm"
                                className="touch-target relative"
                                aria-expanded={replying}
                                onClick={() =>
                                    thread.onReply(replying ? null : comment.id)
                                }
                            >
                                <Reply aria-hidden="true" />
                                {t('comments.reply')}
                            </Button>
                        )}
                        {hasMenu && (
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    aria-label={t('comments.more', {
                                        name: comment.author.name,
                                    })}
                                    className="touch-target relative ml-auto inline-flex size-8 items-center justify-center rounded-xl text-text-secondary hover:bg-surface-hover"
                                >
                                    <MoreHorizontal
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {comment.can.edit && (
                                        <DropdownMenuItem
                                            onSelect={() => onEdit(true)}
                                        >
                                            <Pencil aria-hidden="true" />
                                            {t('comments.edit')}
                                        </DropdownMenuItem>
                                    )}
                                    {comment.can.delete && (
                                        <DropdownMenuItem
                                            onSelect={onDelete}
                                            className="text-danger-fg"
                                        >
                                            <Trash2 aria-hidden="true" />
                                            {t('comments.delete')}
                                        </DropdownMenuItem>
                                    )}
                                    {comment.can.moderate &&
                                        !comment.can.delete && (
                                            <DropdownMenuItem
                                                onSelect={onModerate}
                                                className="text-danger-fg"
                                            >
                                                <ShieldAlert aria-hidden="true" />
                                                {t('comments.moderate')}
                                            </DropdownMenuItem>
                                        )}
                                    {comment.can.report && (
                                        <DropdownMenuItem
                                            onSelect={onReport}
                                            disabled={comment.reported}
                                        >
                                            <Flag aria-hidden="true" />
                                            {comment.reported
                                                ? t('reports.already')
                                                : t('reports.action.comment')}
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                )}

                {open && (
                    <ul className="mt-3.5 flex flex-col gap-4">
                        {!collapsed &&
                            comment.replies.map((reply, index) => (
                                <CommentItem
                                    key={reply.id}
                                    comment={reply}
                                    parent={tone}
                                    cut={
                                        !spine &&
                                        !replying &&
                                        index === comment.replies.length - 1
                                    }
                                    thread={thread}
                                />
                            ))}
                        {replying && (
                            <li
                                className="thread-item"
                                data-parent-tone={tone}
                                style={lineColors(tone, tone)}
                            >
                                <Joint cut={!spine} />
                                <div className="min-w-0 flex-1">
                                    <CommentForm
                                        articleId={thread.articleId}
                                        maxLength={thread.maxLength}
                                        id={`responder-${comment.id}`}
                                        label={t('comments.write_reply')}
                                        submit={t('comments.reply')}
                                        parent={comment}
                                        onCancel={() => thread.onReply(null)}
                                        onPosted={thread.onPosted}
                                    />
                                </div>
                            </li>
                        )}
                    </ul>
                )}

                {collapsed && total > 0 && !replying && (
                    <button
                        type="button"
                        aria-expanded="false"
                        onClick={() => setCollapsed(false)}
                        className="mt-3 inline-flex h-10 items-center gap-2.5 self-start rounded-full bg-surface-selected/60 pr-3.5 pl-1.5 text-label font-bold text-primary-text transition-colors hover:bg-surface-selected"
                    >
                        <span aria-hidden="true" className="flex -space-x-2">
                            {replyAuthors(comment).map((author) => (
                                <UserAvatar
                                    key={author.username}
                                    name={author.name}
                                    avatar={author.avatar}
                                    color={author.color}
                                    className="size-7 text-[0.625rem] ring-2 ring-bg"
                                />
                            ))}
                        </span>
                        {tc('comments.show_replies', total)}
                    </button>
                )}
            </div>
        </li>
    );
}
