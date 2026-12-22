// Main path.
export const AUTH_PATH = '/auth';

// Secondary paths.
export const AUTH_ROUTES = {
    LOGIN: '/login',
    REGISTRATION: '/registration',
    REGISTRATION_CONFIRMATION: '/registration-confirmation',
    REGISTRATION_EMAIL_RESENDING: "/registration-email-resending",
    ME: '/me',
    REFRESH_TOKEN: '/refresh-token',
    LOGOUT: '/logout',
    PASSWORD_RECOVERY: '/password-recovery',
    NEW_PASSWORD: '/new-password'
} as const;
