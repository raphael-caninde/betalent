/**
 * Constants que determina o tempo de expiração do código de redefinição de senha
 */
export const PASSWORD_RESET_EXPIRY_MINUTES = 30

/**
 * Constants que determina o limite de tentativas de redefinição de senha
 */
export const PASSWORD_RESET_MAX_TRIES = 3

/**
 * Constants que determina o número de rounds utilizados pelo algoritmo bcrypt para gerar o hash.
 */
export const BCRYPT_SALT_ROUNDS = 10
