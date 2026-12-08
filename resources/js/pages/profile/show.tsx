import { Head, Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, FileText, PenLine } from 'lucide-react';
import ProfileCover from '@/components/account/profile-cover';
import ArticleCard from '@/components/articles/article-card';
import ReportMenu from '@/components/reports/report-menu';
import ShareButton from '@/components/share/share-button';
import { Button } from '@/components/ui/button';
import Mascot from '@/components/ui/mascot';
import Pagination from '@/components/ui/pagination';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import { create } from '@/routes/articles';
import { edit } from '@/routes/profile';
import { show } from '@/routes/profiles';
import type { ArticleSummary, PastelTone } from '@/types';
import NativeSelect from '@/components/ui/native-select';

type Props = {
    profile: {
        name: string;
        username: string;
        bio: string | null;
        avatar: string | null;
        color?: PastelTone | null;
        cover?: string | null;
        /** AAAA-MM-DD */
        memberSince: string;
    };
    /** Denunciar o perfil (RF-164): quem pode e se já denunciou. */
    report: { id: number; canReport: boolean; reported: boolean };
    /** Os artigos visíveis da pessoa, por página (p5-06). */
    articles: {
        data: ArticleSummary[];
        currentPage: number;
        lastPage: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    order: 'recentes' | 'antigos';
};

/** Endereço do perfil com a ordem e a página, sem o que for padrão. */
function profileUrl(username: string, order: string, page = 1): string {
    const query: Record<string, string | number> = {};

    if (order === 'antigos') query.ordem = order;
    if (page > 1) query.page = page;

    return show({ username }, { query }).url;
}

/**
 * Perfil público em /@username (prancha "Perfil do autor", RF-025, D77):
 * a capa (RF-391), quem é, os artigos publicados e "Compartilhar perfil"
 * (RF-163).
 */
export default function ProfileShow({
    profile,
    articles,
    order,
    report,
}: Props) {
    const articleCount = articles.total;
    const { auth } = usePage().props;
    const { t, tc, locale } = useTranslation();
    const own = auth.user?.username === profile.username;
    const since = new Intl.DateTimeFormat(locale.replace('_', '-'), {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(`${profile.memberSince}T00:00:00Z`));

    return (
        <>
            <Head title={`${profile.name} (@${profile.username})`} />

            <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-4 pt-4 pb-24 sm:gap-10 sm:px-8 sm:pt-8">
                <section className="relative animate-rise overflow-hidden rounded-section bg-surface-muted">
                    <ProfileCover
                        name={profile.name}
                        cover={profile.cover}
                        color={profile.color}
                        className="aspect-[3/1] max-h-75 min-h-28 sm:min-h-35"
                    />
                    {/*
                     * Celular: foto, texto e ações empilhados. Tablet: as ações
                     * descem alinhadas ao texto. Desktop: ficam à direita (D125).
                     */}
                    <div className="relative grid items-start gap-x-8 gap-y-4 px-6 pb-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:px-12 sm:pb-10 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
                        <UserAvatar
                            name={profile.name}
                            avatar={profile.avatar}
                            color={profile.color}
                            ring
                            className="-mt-12 size-24 text-[2rem] ring-4 ring-offset-4 ring-offset-surface-muted sm:row-span-2 sm:-mt-16 sm:size-32 sm:text-[2.625rem] sm:ring-[5px] sm:ring-offset-[6px] lg:row-span-1"
                        />
                        <div className="flex min-w-0 flex-col gap-2 sm:pt-5">
                            <h1 className="font-display text-[1.875rem]/9 font-extrabold tracking-[-0.02em] break-words sm:text-[2.25rem]/11">
                                {profile.name}
                            </h1>
                            <span className="font-bold text-text-secondary">
                                @{profile.username}
                            </span>
                            {profile.bio && (
                                <p className="mt-1 max-w-155 text-body leading-[1.625rem] whitespace-pre-line">
                                    {profile.bio}
                                </p>
                            )}
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-meta font-semibold text-text-secondary">
                                <span className="inline-flex items-center gap-1.5">
                                    <FileText
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {tc('profile.articles_count', articleCount)}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarDays
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {t('profile.member_since', { date: since })}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:col-start-2 lg:col-start-3 lg:row-start-1 lg:pt-5">
                            <ShareButton
                                label={t('share.profile_action')}
                                title={t('share.profile_title')}
                                linkLabel={t('share.profile_link')}
                                text={profile.name}
                                path={show({ username: profile.username }).url}
                                size="sm"
                                className="touch-target relative"
                            />
                            {own && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="touch-target relative"
                                >
                                    <Link href={edit()}>
                                        <PenLine aria-hidden="true" />
                                        {t('profile.edit')}
                                    </Link>
                                </Button>
                            )}
                            {/* Denunciar é raro: fica no "Mais ações", como na leitura */}
                            <ReportMenu
                                target="profile"
                                id={report.id}
                                subject={t('reports.subject.profile', {
                                    username: profile.username,
                                })}
                                label={t('profile.more_actions')}
                                canReport={report.canReport}
                                reported={report.reported}
                            />
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="published-title"
                    className="flex flex-col gap-5"
                >
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <h2
                            id="published-title"
                            className="font-display text-[1.625rem] font-extrabold"
                        >
                            {t('profile.articles.title')}
                        </h2>
                        {articleCount > 1 && (
                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="perfil-ordem"
                                    className="text-caption font-bold"
                                >
                                    {t('search.sort.label')}
                                </label>
                                <NativeSelect
                                    id="perfil-ordem"
                                    value={order}
                                    onChange={(event) =>
                                        router.get(
                                            profileUrl(
                                                profile.username,
                                                event.target.value,
                                            ),
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                    size="md"
                                    className="min-w-50"
                                >
                                    <option value="recentes">
                                        {t('search.sort.recent')}
                                    </option>
                                    <option value="antigos">
                                        {t('search.sort.oldest')}
                                    </option>
                                </NativeSelect>
                            </div>
                        )}
                    </div>
                    {articleCount > 0 ? (
                        <>
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-6">
                                {articles.data.map((article) => (
                                    <ArticleCard
                                        key={article.url}
                                        article={article}
                                    />
                                ))}
                            </div>
                            {articles.lastPage > 1 && (
                                <p
                                    role="status"
                                    className="-mb-2 text-center text-meta text-text-secondary"
                                >
                                    {t('listing.showing', {
                                        first: articles.from ?? 0,
                                        last: articles.to ?? 0,
                                        count: articles.total,
                                    })}
                                </p>
                            )}
                            <Pagination
                                current={articles.currentPage}
                                last={articles.lastPage}
                                href={(page) =>
                                    profileUrl(profile.username, order, page)
                                }
                            />
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface px-6 py-10 text-center">
                            <Mascot
                                art={own ? 'escrevendo' : 'esperando'}
                                size={140}
                                float
                                grounded
                            />
                            <p className="font-display text-h3 font-extrabold">
                                {t('profile.empty.title')}
                            </p>
                            <p className="max-w-110 text-body text-text-secondary">
                                {own
                                    ? t('profile.empty.own')
                                    : t('profile.empty.text', {
                                          name: profile.name.split(' ')[0],
                                      })}
                            </p>
                            {own && (
                                <Button asChild size="md" className="mt-2">
                                    <Link href={create()}>
                                        <PenLine aria-hidden="true" />
                                        {t('profile.empty.write')}
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
