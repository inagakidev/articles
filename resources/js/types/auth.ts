import type { PastelTone } from './articles';

export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    /** A cor do perfil (D118); nula, vale a derivada do nome. */
    avatar_color?: PastelTone | null;
    email_verified_at: string | null;
    /** A administradora da instalação (D56). */
    is_admin?: boolean;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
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
