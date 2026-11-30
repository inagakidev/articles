import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import SkipLink, { MAIN_ID } from '@/components/ui/skip-link';

describe('atalho para o conteúdo', () => {
    it('leva ao conteúdo principal e fica escondido até ter o foco', () => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        render(<SkipLink />);

        const link = screen.getByRole('link', {
            name: 'Pular para o conteúdo',
        });
        expect(link).toHaveAttribute('href', `#${MAIN_ID}`);
        expect(link).toHaveClass('sr-only', 'focus:not-sr-only');
    });
});
