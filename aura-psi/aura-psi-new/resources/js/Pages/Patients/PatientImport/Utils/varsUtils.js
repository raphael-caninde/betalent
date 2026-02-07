/**
 * Constantes relacionadas à importação de pacientes.
 */
export const ALLOWED_FILE_TYPES = ['.csv', '.xlsx', '.xls']
export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
export const MAX_IMPORT_ROWS = 500

export const MODEL_HEADERS = [
    'Nome',
    'Nascimento',
    'País',
    'WhatsApp',
    'Email (opcional)',

    'Dia da semana que o paciente vai (geralmente)',
    'Horário',
    'Recorrência das sessões',
    'Enviar lembrete de sessão automático (sim/não)',
    'Enviar lembrete',

    'Recorrência do pagamento',
    'Valor combinado',
    'Enviar mensagem de cobrança automática (sim/não)',
    'Enviar cobrança'
]

// Exemplo de linha única (primeira linha de dados do modelo)
export const MODEL_EXAMPLE = [
    'Ana Souza',
    '14/08/1993',
    'BR',
    '+55 43 98888-7777',
    'ana.souza@example.com',

    'Quarta-feira',
    '14:00',
    'Semanal',
    'sim',
    '24h antes da sessão',

    'Mensal',
    '150.00',
    'sim',
    'Junto com o lembrete'
]

export const CSV_HEADERS = MODEL_HEADERS
export const CSV_EXAMPLE = MODEL_EXAMPLE
