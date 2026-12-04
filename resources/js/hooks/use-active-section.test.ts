import { act, renderHook } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { useActiveSection } from '@/hooks/use-active-section';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

/** Observador falso: o teste decide quais seções estão na faixa de leitura. */
let notify: Callback = () => {};
const disconnect = vi.fn();

class FakeObserver {
    constructor(callback: Callback) {
        notify = callback;
    }
    observe() {}
    disconnect = disconnect;
}

const ids = ['como', 'recursos', 'faq'] as const;

function cross(id: string, isIntersecting: boolean) {
    act(() =>
        notify([{ target: document.getElementById(id)!, isIntersecting }]),
    );
}

describe('seção em leitura', () => {
    beforeEach(() => {
        vi.stubGlobal('IntersectionObserver', FakeObserver);
        ids.forEach((id) => {
            const section = document.createElement('section');
            section.id = id;
            document.body.append(section);
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        document.body.innerHTML = '';
        disconnect.mockClear();
    });

    it('começa sem nenhuma seção, como na abertura da página', () => {
        const { result } = renderHook(() => useActiveSection(ids));

        expect(result.current).toBeNull();
    });

    it('marca a seção que cruza a faixa e troca quando a próxima entra', () => {
        const { result } = renderHook(() => useActiveSection(ids));

        cross('como', true);
        expect(result.current).toBe('como');

        cross('como', false);
        cross('recursos', true);
        expect(result.current).toBe('recursos');
    });

    it('com duas seções na faixa, vale a primeira da página', () => {
        const { result } = renderHook(() => useActiveSection(ids));

        cross('faq', true);
        cross('recursos', true);

        expect(result.current).toBe('recursos');
    });

    it('volta a nenhuma ao subir para a abertura e para de observar ao sair', () => {
        const { result, unmount } = renderHook(() => useActiveSection(ids));

        cross('como', true);
        cross('como', false);
        expect(result.current).toBeNull();

        unmount();
        expect(disconnect).toHaveBeenCalled();
    });

    it('sem IntersectionObserver no navegador, nada fica marcado', () => {
        vi.stubGlobal('IntersectionObserver', undefined);
        const { result } = renderHook(() => useActiveSection(ids));

        expect(result.current).toBeNull();
    });
});
