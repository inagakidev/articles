import { Link } from '@inertiajs/react';
import { LanguageToggle } from '@/components/preferences/language-switch';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import MotionToggle from '@/components/ui/motion-toggle';
import { CurrentStar } from '@/layouts/parts/header-bar';
import {
    HeaderMenuDivider,
    HeaderMenuPanel,
    menuLinkClass,
    menuPillClass,
    menuTileClass,
    stagger,
} from '@/layouts/parts/header-menu';
import type { HeaderMenuState } from '@/layouts/parts/header-menu';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login } from '@/routes';
import { index as articles } from '@/routes/articles';

export type LandingSection = {
    id: string;
    label: string;
    /** É a seção em leitura. */
    current: boolean;
};

/**
 * Menu da apresentação no celular e no tablet (protótipo "Responsivo"): as
 * seções, as preferências e os links de leitura e de entrada.
 */
export default function LandingMenu({
    menu,
    sections,
    signedIn,
}: {
    menu: HeaderMenuState;
    sections: LandingSection[];
    signedIn: boolean;
}) {
    const { t } = useTranslation();

    return (
        <HeaderMenuPanel menu={menu}>
            <nav aria-label={t('landing.nav.label')}>
                <ul className="flex flex-col gap-0.5">
                    {sections.map((section, index) => (
                        <li
                            key={section.id}
                            className="animate-rise"
                            style={stagger(index)}
                        >
                            <a
                                href={`#${section.id}`}
                                aria-current={
                                    section.current ? 'location' : undefined
                                }
                                onClick={() => menu.close(false)}
                                className={menuLinkClass}
                            >
                                <span className="relative pr-4">
                                    {section.label}
                                    {section.current && (
                                        <CurrentStar className="-top-1 right-0" />
                                    )}
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
            <HeaderMenuDivider />
            <div
                className="grid animate-rise grid-cols-3 gap-2"
                style={stagger(sections.length)}
            >
                <ThemeToggle withLabel className={menuTileClass} />
                <LanguageToggle withIcon className={menuTileClass} />
                <MotionToggle className={menuTileClass} />
            </div>
            <div
                className={cn(
                    'mt-1.5 grid animate-rise gap-2',
                    !signedIn && 'grid-cols-2',
                )}
                style={stagger(sections.length + 1)}
            >
                <Link
                    href={articles()}
                    className={cn(menuPillClass, 'text-text-primary')}
                >
                    {t('landing.cta.read_short')}
                </Link>
                {!signedIn && (
                    <Link
                        href={login()}
                        className={cn(menuPillClass, 'text-primary-text')}
                    >
                        {t('site.nav.login')}
                    </Link>
                )}
            </div>
        </HeaderMenuPanel>
    );
}
