import { useEffect, useRef } from 'react';
import { compactNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';

/**
 * O número embaixo do ícone de uma ação (curtidas, comentários,
 * favoritos): some quando é zero, usa algarismos de largura fixa e o formato
 * curto ("1,2 mil"). Quando muda, só os algarismos novos sobem para o lugar,
 * acesos por um instante. O número é só visual; o nome do botão já diz a
 * contagem.
 */
export default function ActionCount({ value }: { value: number }) {
    const { locale } = useTranslation();
    const text = value === 0 ? '' : compactNumber(value, locale);
    const previous = useRef<string | null>(null);
    const before = previous.current;

    useEffect(() => {
        previous.current = text;
    }, [text]);

    if (text === '') {
        return null;
    }

    // Compara da direita para a esquerda: 23 → 24 muda só o 4
    const offset = before === null ? 0 : before.length - text.length;

    return (
        <span
            aria-hidden="true"
            className="inline-flex font-semibold tabular-nums"
        >
            {text.split('').map((char, index) => {
                const changed =
                    before !== null && before[index + offset] !== char;

                return (
                    <span
                        key={
                            changed
                                ? `${index}-${char}-${value}`
                                : `${index}-${char}`
                        }
                        className={changed ? 'count-roll' : undefined}
                    >
                        {char}
                    </span>
                );
            })}
        </span>
    );
}
