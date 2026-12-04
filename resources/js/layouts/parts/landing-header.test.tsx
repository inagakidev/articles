import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import LandingHeader from '@/layouts/parts/landing-header';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

/** Avisa o cabeçalho de que uma seção entrou na faixa de leitura. */
let notify: Callback = () => {};

class FakeObserver {
    constructor(callback: Callback) {
        notify = callback;
    }
    observe() {}
    disconnect() {}
}

const menuButton = () => screen.getByRole('button', { name: 'Menu' });

describe('cabeçalho da apresentação', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => ({
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        );
        vi.stubGlobal('IntersectionObserver', FakeObserver);
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        document.body.innerHTML = '';
    });

    it('leva às seções, troca tema e idioma, pausa as animações e chama para escrever', () => {
        render(<LandingHeader />);
        const sections = screen.getByRole('navigation', { name: 'Seções' });

        expect(
            [...sections.querySelectorAll('a')].map((link) =>
                link.getAttribute('href'),
            ),
        ).toEqual(['#como', '#recursos', '#para-quem', '#faq']);
        expect(
            screen.getByRole('button', { name: 'Pausar animações' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute(
            'href',
            '/login',
        );
        expect(
            screen.getByRole('link', { name: /Começar a escrever/ }),
        ).toHaveAttribute('href', '/register');
        expect(
            screen.getByRole('button', { name: /Tema/i }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /English/ }),
        ).toBeInTheDocument();
    });

    it('para quem já entrou, chama para escrever e mostra o menu da conta', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        render(<LandingHeader />);

        expect(screen.getByRole('link', { name: 'Escrever' })).toHaveAttribute(
            'href',
            '/write',
        );
        expect(
            screen.getByRole('button', { name: 'Menu da conta: Lia Martins' }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Entrar' })).toBeNull();
    });

    it('marca a seção em leitura com aria-current e a estrelinha', () => {
        const section = document.createElement('section');
        section.id = 'recursos';
        document.body.append(section);
        render(<LandingHeader />);
        const sections = screen.getByRole('navigation', { name: 'Seções' });

        expect(sections.querySelector('[aria-current]')).toBeNull();

        act(() => notify([{ target: section, isIntersecting: true }]));

        const current = within(sections).getByRole('link', {
            name: 'Recursos',
        });
        expect(current).toHaveAttribute('aria-current', 'location');
        expect(current.querySelector('svg')).not.toBeNull();
        expect(
            within(sections).getByRole('link', { name: 'Perguntas' }),
        ).not.toHaveAttribute('aria-current');
    });

    it('abre o menu do celular com as seções, as preferências e "Entrar"', () => {
        render(<LandingHeader />);

        expect(menuButton()).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(menuButton());

        expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
        const menu = document.getElementById(
            menuButton().getAttribute('aria-controls')!,
        )!;
        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual([
            '#como',
            '#recursos',
            '#para-quem',
            '#faq',
            '/artigos',
            '/login',
        ]);
        expect(
            within(menu).getByRole('button', { name: /Tema/ }),
        ).toHaveTextContent('Tema');
        expect(
            within(menu).getByRole('button', { name: 'Pausar animações' }),
        ).toBeInTheDocument();
    });

    it('fecha o menu ao escolher uma seção, ao tocar fora e com Esc, que devolve o foco', () => {
        render(<LandingHeader />);
        const controls = () =>
            document.getElementById(
                menuButton().getAttribute('aria-controls')!,
            );

        fireEvent.click(menuButton());
        fireEvent.click(
            within(controls()!).getByRole('link', { name: 'Perguntas' }),
        );
        expect(controls()).toBeNull();

        fireEvent.click(menuButton());
        fireEvent.click(screen.getByTestId('landing-menu-overlay'));
        expect(controls()).toBeNull();

        fireEvent.click(menuButton());
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(controls()).toBeNull();
        expect(menuButton()).toHaveFocus();
    });
});
