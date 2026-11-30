import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { PenLine } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { MascotArt } from '@/components/ui/mascot';
import { mascotUrls } from '@/components/ui/mascot';
import { useWriteHref } from '@/hooks/use-write-href';
import SiteLogo from '@/layouts/parts/site-logo';
import type { TranslationKey } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { register, search } from '@/routes';
import { index as articles, mine } from '@/routes/articles';
import { content, privacy, terms } from '@/routes/policies';
import { create as dataRequest } from '@/routes/privacy/request';

type Reaction = { art: MascotArt; say: TranslationKey };

type FooterLink = Reaction & {
    href: NonNullable<InertiaLinkProps['href']>;
    label: TranslationKey;
};

const rest: Reaction = { art: 'lendo', say: 'site.footer.say.rest' };
const cheer: Reaction = { art: 'comemorando', say: 'site.footer.say.write' };

/** As poses que o rodapé usa, para as imagens já estarem prontas na troca. */
const poses: MascotArt[] = [
    'lendo',
    'procurando',
    'escrevendo',
    'pensativo',
    'comemorando',
];

/** Para onde voa cada pedaço de confete, em volta do mascote. */
const pieces = Array.from({ length: 16 }, (_, index) => {
    const angle = (index / 16) * Math.PI * 2;
    const distance = 90 + (index % 3) * 25;

    return {
        x: Math.round(Math.cos(angle) * distance),
        y: Math.round(Math.sin(angle) * distance) - 40,
        color: [
            'bg-primary',
            'bg-pastel-mint',
            'bg-pastel-yellow',
            'bg-pastel-pink',
            'bg-pastel-blue',
            'bg-pastel-peach',
        ][index % 6],
    };
});

/**
 * Rodapé das páginas públicas, da leitura e da apresentação (D104): o
 * mascote muda de pose e o balão muda de fala conforme o link sob o mouse ou
 * com o foco, e "Começar a escrever" solta confete. Tema e idioma ficam no
 * cabeçalho e em Configurações > Aparência, não aqui.
 *
 * O mascote é decorativo e o balão não é anunciado a cada troca: quem usa
 * leitor de tela ouve só o nome dos links.
 */
export default function SiteFooter() {
    const { t } = useTranslation();
    const { auth } = usePage().props;
    const writeHref = useWriteHref();
    const [reaction, setReaction] = useState<Reaction>(rest);
    const [burst, setBurst] = useState(0);

    const groups: { title: TranslationKey; links: FooterLink[] }[] = [
        {
            title: 'site.footer.read',
            links: [
                {
                    href: articles(),
                    label: 'site.nav.articles',
                    art: 'lendo',
                    say: 'site.footer.say.articles',
                },
                {
                    href: search(),
                    label: 'site.nav.search',
                    art: 'procurando',
                    say: 'site.footer.say.search',
                },
            ],
        },
        {
            title: 'site.footer.write',
            links: [
                auth.user
                    ? {
                          href: mine(),
                          label: 'site.nav.my_articles',
                          art: 'escrevendo',
                          say: 'site.footer.say.mine',
                      }
                    : {
                          href: register(),
                          label: 'site.nav.register',
                          art: 'escrevendo',
                          say: 'site.footer.say.register',
                      },
                {
                    href: content(),
                    label: 'site.footer.review',
                    art: 'escrevendo',
                    say: 'site.footer.say.review',
                },
            ],
        },
        {
            title: 'policies.breadcrumb.policies',
            links: [
                {
                    href: terms(),
                    label: 'policies.terms',
                    art: 'pensativo',
                    say: 'site.footer.say.terms',
                },
                {
                    href: privacy(),
                    label: 'policies.privacy',
                    art: 'pensativo',
                    say: 'site.footer.say.privacy',
                },
                {
                    href: dataRequest(),
                    label: 'site.footer.data_request',
                    art: 'pensativo',
                    say: 'site.footer.say.data_request',
                },
            ],
        },
    ];

    const react = (next: Reaction) => () => setReaction(next);
    const celebrate = () => {
        setReaction(cheer);
        setBurst((count) => count + 1);
    };

    return (
        <footer
            className="site-footer relative overflow-hidden border-t border-border"
            onPointerLeave={react(rest)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setReaction(rest);
                }
            }}
        >
            <div className="mx-auto grid max-w-page gap-6 px-4 pt-10 sm:grid-cols-[1fr_auto] sm:px-8">
                <div className="flex flex-col gap-5">
                    <p className="self-start rounded-[1.25rem_1.25rem_1.25rem_0.375rem] border border-border bg-surface px-4.5 py-3.5 font-display text-[1.25rem] leading-snug font-extrabold">
                        <span key={reaction.say} className="footer-say">
                            {t(reaction.say)}
                        </span>
                    </p>
                    <div className="flex flex-wrap gap-x-7 gap-y-5">
                        {groups.map(({ title, links }) => (
                            <nav
                                key={title}
                                aria-label={t(title)}
                                className="flex flex-col gap-2 text-meta"
                            >
                                <span
                                    aria-hidden="true"
                                    className="font-display text-caption font-extrabold tracking-[0.08em] text-text-secondary uppercase"
                                >
                                    {t(title)}
                                </span>
                                {links.map(({ href, label, art, say }) => (
                                    <Link
                                        key={label}
                                        href={href}
                                        onPointerEnter={react({ art, say })}
                                        onFocus={react({ art, say })}
                                        className="footer-link self-start font-semibold"
                                    >
                                        {t(label)}
                                    </Link>
                                ))}
                            </nav>
                        ))}
                    </div>
                    <Button
                        asChild
                        size="lg"
                        className="self-start"
                        onPointerEnter={celebrate}
                        onFocus={celebrate}
                    >
                        <Link href={writeHref}>
                            <PenLine aria-hidden="true" />
                            {t('site.footer.start_writing')}
                        </Link>
                    </Button>
                </div>

                <div
                    aria-hidden="true"
                    data-pose={reaction.art}
                    className="relative h-42.5 w-40 justify-self-end sm:h-57.5 sm:w-55 sm:self-end"
                >
                    {poses.map((art) => (
                        <img
                            key={art}
                            src={mascotUrls[art]}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            className={cn(
                                'footer-pose',
                                art === reaction.art && 'is-on',
                            )}
                        />
                    ))}
                    {burst > 0 && (
                        <span key={burst} className="footer-confetti">
                            {pieces.map(({ x, y, color }, index) => (
                                <i
                                    key={index}
                                    className={color}
                                    style={
                                        {
                                            '--confetti-x': `${x}px`,
                                            '--confetti-y': `${y}px`,
                                            animationDelay: `${(index % 4) * 30}ms`,
                                        } as CSSProperties
                                    }
                                />
                            ))}
                        </span>
                    )}
                </div>
            </div>

            <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-5 sm:px-8">
                <SiteLogo height={32} />
                <p className="text-caption text-text-secondary">
                    {t('site.footer.about')}
                </p>
            </div>
        </footer>
    );
}
