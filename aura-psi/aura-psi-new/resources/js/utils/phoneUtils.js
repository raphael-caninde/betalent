/**
 * Utilitários para manipulação e validação de números de telefone.
 */
import BrazilFlagIcon from '@/Components/Icons/BrazilFlagIcon.vue';
import SpainFlagIcon from '@/Components/Icons/SpainFlagIcon.vue';
import UsaFlagIcon from '@/Components/Icons/UsaFlagIcon.vue';
import GlobeIcon from '@/Components/Icons/GlobeIcon.vue';

// --- Constantes Exportadas ---

export const phoneMasks = {
    BR: ['+55 (##) ####-####', '+55 (##) #####-####'],
    ES: '+34 ### ### ###',
    US: '+1 (###) ###-####'
};

export const countryFlags = {
    BR: BrazilFlagIcon,
    ES: SpainFlagIcon,
    US: UsaFlagIcon
};

// --- Funções Exportadas ---

/**
 * Retorna a máscara de telefone para um determinado país.
 * @param {string} countryCode - O código do país (ex: 'BR').
 * @returns {Array|string} A máscara correspondente.
 */
export function getPhoneMask(countryCode) {
    return phoneMasks[countryCode] || '';
}

/**
 * Retorna o componente do ícone da bandeira para um determinado país.
 * @param {string} countryCode - O código do país (ex: 'BR').
 * @returns {object} O componente Vue da bandeira.
 */
export function getCountryFlagComponent(countryCode) {
    return countryFlags[countryCode] || GlobeIcon;
}

/**
 * Valida o comprimento de um número de telefone com base no país.
 * @param {string} phone - O número de telefone.
 * @param {string} countryCode - O código do país.
 * @returns {boolean} True se o telefone for válido.
 */
export function validatePhoneNumber(phone, countryCode) {
    const digits = (phone || '').replace(/\D/g, '');
    if (!digits) return true; // Não mostra erro se vazio

    const lengths = {
        BR: [12, 13], // +55 + DDD + 8 ou 9 dígitos
        ES: [11],     // +34 + 9 dígitos
        US: [11]      // +1 + 10 dígitos
    };
    return (lengths[countryCode] || []).includes(digits.length);
}

/**
 * Remove todos os caracteres não numéricos de uma string de telefone.
 * @param {string} phone - O número de telefone a ser limpo.
 * @returns {string} O número de telefone contendo apenas dígitos.
 */
export function sanitizePhoneNumber(phone) {
    return phone ? String(phone).replace(/\D/g, '') : '';
}

/**
 * Busca o DDD de uma cidade através da API de backend.
 * @param {string} stateUf - A sigla do estado.
 * @param {string} cityName - O nome da cidade.
 * @returns {Promise<string|null>} O DDD da cidade ou nulo.
 */
export async function fetchDdd(stateUf, cityName) {
    try {
        const url = route('api.ddd', { uf: stateUf, city: cityName });
        const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) return null;
        
        const data = await response.json();
        // A API de backend pode retornar { "ddd": "43" } ou { "ddd": null }
        return data?.ddd ?? null;
    } catch (error) {
        console.error("Erro ao buscar DDD no backend:", error);
        return null;
    }
}

/**
 * Substitui o DDD de um número de telefone existente pelo novo DDD.
 * Preserva o restante do número.
 * @param {string} currentPhone - O número de telefone atual.
 * @param {string} newDdd - O novo DDD a ser inserido.
 * @returns {string} O número de telefone completo com o novo DDD.
 */
export function replaceDdd(currentPhone, newDdd) {
    const digits = sanitizePhoneNumber(currentPhone);

    // Se não há número, apenas retorna o novo DDD formatado.
    if (!digits || digits.length <= 2) {
        return `+55 (${newDdd}) `;
    }

    let mainNumber;

    // Isola o número principal (sem DDD e sem código do país)
    if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
        // Formato completo: +55 (11) 98888-7777 -> "5511988887777"
        mainNumber = digits.substring(4); // Pega a parte após "55" e o DDD antigo (2 dígitos)
    } else if (digits.length === 10 || digits.length === 11) {
        // Formato sem país: (11) 98888-7777 -> "11988887777"
        mainNumber = digits.substring(2); // Pega a parte após o DDD antigo (2 dígitos)
    } else if (digits.length === 8 || digits.length === 9) {
        // Formato sem DDD: 98888-7777 -> "988887777"
        mainNumber = digits;
    } else {
        // Formato desconhecido, não faz nada para evitar quebrar o número
        return currentPhone;
    }

    // Remonta o número completo com o novo DDD para a máscara formatar corretamente
    return `+55 (${newDdd}) ${mainNumber}`;
}