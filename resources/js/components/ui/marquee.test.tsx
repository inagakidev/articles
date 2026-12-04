import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import Marquee from '@/components/ui/marquee';

// O jsdom não mede nada: cada item tem 200 px, com 20 px entre eles, e a
// faixa tem `frameWidth`.
const ITEM = 200;
const GAP = 20;
let frameWidth = 1000;

describe('faixa rolante', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                disconnect() {}
            },
        );
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
            function (this: HTMLElement) {
                return this.classList.contains('marquee') ? frameWidth : 0;
            },
        );
        vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(
            function (this: HTMLElement) {
                const items = this.querySelectorAll('[data-item]').length;
                return items * (ITEM + GAP) - GAP;
            },
        );
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    const halves = (container: HTMLElement) =>
        [...container.querySelectorAll('.marquee-track > div')].map(
            (half) => half.querySelectorAll('[data-item]').length,
        );

    it('repete o conteúdo curto até cada metade cobrir a faixa, sem espaço vazio', () => {
        frameWidth = 1000;
        const { container } = render(
            <Marquee>
                <span data-item>Front-end</span>
                <span data-item>DevOps</span>
            </Marquee>,
        );

        // Um conteúdo ocupa 440 px; para cobrir 1000 px, são 3 por metade
        expect(halves(container)).toEqual([6, 6]);
        // Só o primeiro conteúdo é lido e recebe foco
        const visible = [
            ...container.querySelectorAll('[data-item]'),
        ].filter((item) => !item.closest('[aria-hidden="true"]'));
        expect(visible).toHaveLength(2);
    });

    it('não repete quando o conteúdo já é mais largo que a faixa', () => {
        frameWidth = 300;
        const { container } = render(
            <Marquee>
                <span data-item>Front-end</span>
                <span data-item>DevOps</span>
            </Marquee>,
        );

        expect(halves(container)).toEqual([2, 2]);
        expect(
            container
                .querySelector<HTMLElement>('.marquee-track')!
                .style.getPropertyValue('--marquee-repeat'),
        ).toBe('1');
    });
});
