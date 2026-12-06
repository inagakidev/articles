import type { PastelTone } from './articles';

/** A pessoa logada: só os campos que o servidor manda (SessionUser, D122). */
export type User = {
    id: number;
    name: string;
    username: string;
    email: string;
    avatar: string | null;
    /** A cor do perfil (D118); nula, vale a derivada do nome. */
    avatar_color: PastelTone | null;
    email_verified_at: string | null;
    /** A administradora da instalação (D56). */
    is_admin: boolean;
};

export type Auth = {
    user: User;
    /** O 2FA da administradora está ligado (D84). */
    adminTwoFactor?: boolean;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
