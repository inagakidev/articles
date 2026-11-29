import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import {
    FIRST_RENDER_TIME_ZONE,
    isToday,
    shortDate,
    time,
    useDates,
} from '@/lib/dates';

// 14 nov 2026, 01:30 em UTC: ainda dia 13, 22:30, em São Paulo
const ISO = '2026-11-14T01:30:00Z';

describe('datas', () => {
    it('formatam no fuso pedido', () => {
        expect(time(ISO, 'pt_BR', 'UTC')).toBe('01:30');
        expect(time(ISO, 'pt_BR', FIRST_RENDER_TIME_ZONE)).toBe('22:30');
        expect(shortDate(ISO, 'pt_BR', 'UTC')).toBe('14 de nov');
        expect(shortDate(ISO, 'pt_BR', FIRST_RENDER_TIME_ZONE)).toBe(
            '13 de nov',
        );
    });

    it('"hoje" depende do fuso', () => {
        vi.useFakeTimers({ now: new Date('2026-11-14T12:00:00Z') });

        expect(isToday(ISO, 'UTC')).toBe(true);
        expect(isToday(ISO, FIRST_RENDER_TIME_ZONE)).toBe(false);

        vi.useRealTimers();
    });
});

function Clock() {
    const { time, shortDate } = useDates();

    return (
        <p>
            {shortDate(ISO, 'pt_BR')}, {time(ISO, 'pt_BR')}
        </p>
    );
}

describe('datas com SSR', () => {
    const zone = process.env.TZ;

    // Quem lê em UTC; o servidor, em qualquer fuso
    beforeEach(() => {
        process.env.TZ = 'UTC';
    });

    afterEach(() => {
        process.env.TZ = zone;
    });

    it('o HTML do servidor usa o fuso fixo, e o React assume sem divergir', async () => {
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Clock />);
        expect(container.textContent).toBe('13 de nov, 22:30');

        const errors = vi.fn();

        await act(async () => {
            hydrateRoot(container, <Clock />, { onRecoverableError: errors });
        });

        expect(errors).not.toHaveBeenCalled();
        // Depois de assumir, o fuso de quem lê
        expect(container.textContent).toBe('14 de nov, 01:30');
    });
});
