import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import LivePreview from '@/components/editor/live-preview';
import type { ReadableArticle } from '@/types';

const article: ReadableArticle = {
    title: 'Filas no Laravel',
    language: 'pt_BR',
    category: { name: 'Back-end', color: 'lavender', slug: 'back-end' },
    tags: ['php'],
    cover: null,
    html: '<p data-block="0">Começo.</p><h2 data-block="1" id="quem-tira">Quem tira o job</h2><p data-block="2">Fim.</p>',
    toc: [{ id: 'quem-tira', text: 'Quem tira o job', level: 2 }],
    readingMinutes: 3,
    author: { name: 'Rafa Moreira', username: null, bio: null, avatar: null },
};

const idle = { article, loading: false, failed: false };

describe('prévia ao lado do editor', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
    });

    it('mostra o artigo como vai ao ar, com o sumário e as tags', () => {
        render(
            <LivePreview
                preview={idle}
                saved
                layout="side"
                currentBlock={null}
            />,
        );
        const preview = screen.getByRole('region', {
            name: 'Prévia do artigo',
        });

        expect(
            within(preview).getByRole('heading', { name: 'Filas no Laravel' }),
        ).toBeInTheDocument();
        expect(within(preview).getByText('Back-end')).toBeInTheDocument();
        expect(
            within(preview).getByText(
                'Prévia · ainda não publicado · 3 min de leitura',
            ),
        ).toBeInTheDocument();
        expect(within(preview).getByText('1 seção')).toBeInTheDocument();
        expect(within(preview).getByText('#php')).toBeInTheDocument();
    });

    it('marca o bloco em que está o cursor e troca a marca quando ele anda', () => {
        const { container, rerender } = render(
            <LivePreview preview={idle} saved layout="side" currentBlock={1} />,
        );
        const marked = () =>
            [...container.querySelectorAll('.live-preview-current')].map(
                (element) => element.textContent,
            );

        expect(marked()).toEqual(['Quem tira o job']);

        rerender(
            <LivePreview preview={idle} saved layout="side" currentBlock={2} />,
        );

        expect(marked()).toEqual(['Fim.']);
    });

    it('troca entre a largura de computador e a de celular', () => {
        render(
            <LivePreview
                preview={idle}
                saved
                layout="side"
                currentBlock={null}
            />,
        );
        const phone = screen.getByRole('radio', { name: 'Celular' });

        expect(phone).toHaveAttribute('aria-checked', 'false');

        fireEvent.click(phone);

        expect(screen.getByRole('radio', { name: 'Celular' })).toHaveAttribute(
            'aria-checked',
            'true',
        );
    });

    it('antes do primeiro salvamento, explica quando a prévia aparece', () => {
        render(
            <LivePreview
                preview={{ article: null, loading: false, failed: false }}
                saved={false}
                layout="side"
                currentBlock={null}
            />,
        );

        expect(
            screen.getByText(/A prévia aparece depois do primeiro salvamento/),
        ).toBeInTheDocument();
    });

    it('sozinha, é a página do artigo', () => {
        render(
            <LivePreview
                preview={idle}
                saved
                layout="full"
                currentBlock={null}
            />,
        );

        expect(
            screen.getByRole('heading', { level: 1, name: 'Filas no Laravel' }),
        ).toBeInTheDocument();
    });
});
