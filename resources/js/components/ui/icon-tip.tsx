import { createContext, useContext } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type Side = 'top' | 'right' | 'bottom' | 'left';

const SideContext = createContext<Side>('top');

/**
 * De que lado as dicas dos ícones abrem neste trecho: na barra lateral da
 * leitura, à direita (à esquerda sairiam da tela); na fileira do celular,
 * em cima.
 */
export function IconTipSide({ side, children }: { side: Side; children: ReactNode }) {
    return <SideContext.Provider value={side}>{children}</SideContext.Provider>;
}

/**
 * Dica com o nome de uma ação que é só ícone. O provedor fica aqui, num
 * lugar só, para o componente funcionar em qualquer página e nos testes.
 */
export default function IconTip({ label, children }: { label: string; children: ReactElement }) {
    const side = useContext(SideContext);

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent side={side}>{label}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
