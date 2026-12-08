import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { CircleCheck, Clock, FileText, PenLine } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useWriteHref } from '@/hooks/use-write-href';
import SiteLogo from '@/layouts/parts/site-logo';
import type { TranslationKey } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { index as articles } from '@/routes/articles';
import { content, privacy, terms } from '@/routes/policies';
import { create as dataRequest } from '@/routes/privacy/request';

/** As três paradas de um artigo, cada uma na cor do selo dela. */
const stops: {
    Icon: LucideIcon;
    title: TranslationKey;
    text: TranslationKey;
}[] = [
    {
        Icon: PenLine,
        title: 'site.footer.track.draft',
        text: 'site.footer.track.draft_text',
    },
    {
        Icon: Clock,
        title: 'site.footer.track.review',
        text: 'site.footer.track.review_text',
    },
    {
        Icon: CircleCheck,
        title: 'site.footer.track.published',
        text: 'site.footer.track.published_text',
    },
];

/**
 * Rodapé das páginas públicas, da leitura e da apresentação (D105): a marca
 * e os links numa linha e, embaixo, a linha da publicação, com um documento
 * que viaja de Rascunho a Publicado e acende cada parada. Tema e idioma ficam
 * no cabeçalho e em Configurações > Aparência. A apresentação já mostra esse
 * caminho em "Como funciona" e esconde a linha (`withTrack={false}`, D135).
 */
export default function SiteFooter({
    withTrack = true,
}: {
    withTrack?: boolean;
}) {
    const { t } = useTranslation();
    const writeHref = useWriteHref();

    const links: {
        href: NonNullable<InertiaLinkProps['href']>;
        label: TranslationKey;
    }[] = [
        { href: articles(), label: 'site.nav.articles' },
        { href: writeHref, label: 'site.nav.write' },
        { href: terms(), label: 'site.footer.links.terms' },
        { href: content(), label: 'site.footer.links.content' },
        { href: privacy(), label: 'site.footer.links.privacy' },
        { href: dataRequest(), label: 'site.footer.links.data_request' },
    ];

    return (
        <footer className="border-t border-border bg-bg">
            <div className="mx-auto flex max-w-page flex-col gap-9 px-4 pt-9 pb-10 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
                    <SiteLogo withTagline height={56} />
                    <nav
                        aria-label={t('site.footer.links.label')}
                        className="flex flex-wrap gap-x-6 text-meta font-bold"
                    >
                        {links.map(({ href, label }) => (
                            <Link
                                key={label}
                                href={href}
                                className="footer-link inline-flex min-h-11 items-center"
                            >
                                {t(label)}
                            </Link>
                        ))}
                    </nav>
                </div>

                {withTrack && (
                    <div className="publish-track">
                        <span aria-hidden="true" className="publish-run" />
                        <span aria-hidden="true" className="publish-doc">
                            <FileText className="size-3.5" />
                        </span>
                        <ol
                            aria-label={t('site.footer.track.label')}
                            className="grid grid-cols-3 gap-3"
                        >
                            {stops.map(({ Icon, title, text }) => (
                                <li key={title} className="publish-stop">
                                    <span className="publish-dot">
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4.5"
                                        />
                                    </span>
                                    <strong className="font-display text-[0.9375rem] font-extrabold">
                                        {t(title)}
                                    </strong>
                                    <small className="text-caption text-text-secondary">
                                        {t(text)}
                                    </small>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </div>
        </footer>
    );
}
