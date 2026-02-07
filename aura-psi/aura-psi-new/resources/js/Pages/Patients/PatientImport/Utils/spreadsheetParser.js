// utils/spreadsheetParser.js
import * as XLSX from 'xlsx'
import { parseAndValidateCsv } from './csvParser'
import { MAX_IMPORT_ROWS } from './varsUtils'

/** Normaliza strings (acentos, espaços, minúsculas) para comparar cabeçalhos */
function canonicalize(s) {
    return (s || '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ').trim().toLowerCase()
}

/**
 * Processa arquivo de planilha (CSV/XLSX/XLS) com a mesma saída do parser de CSV.
 * @param {File} file
 * @param {string[]} requiredHeaders
 * @param {number} maxRows
 * @returns {Promise<{
 *  columns?: string[],
 *  preview?: any[][],
 *  estimatedTotalLines?: number,
 *  errors: string[],
 *  validations: { rows: boolean, columns: boolean }
 * }>}
 */
export async function parseAndValidateSpreadsheet(
    file,
    requiredHeaders,
    maxRows = MAX_IMPORT_ROWS
) {
    const name = (file?.name || '').toLowerCase()

    // CSV: reusar seu parser atual
    if (name.endsWith('.csv')) {
        return parseAndValidateCsv(file, requiredHeaders, maxRows)
    }

    // XLSX/XLS
    if (!name.endsWith('.xlsx') && !name.endsWith('.xls')) {
        return {
            errors: ['Tipo de arquivo não suportado. Use .csv, .xlsx ou .xls.'],
            validations: { rows: false, columns: false }
        }
    }

    try {
        const buf = await file.arrayBuffer()
        const wb = XLSX.read(buf, { type: 'array' })
        const sheetName = wb.SheetNames[0]
        const ws = wb.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' })

        if (!rows || rows.length === 0) {
            return {
                errors: ['Planilha vazia.'],
                validations: { rows: false, columns: false }
            }
        }

        const [head, ...data] = rows.filter(r => Array.isArray(r) && r.length > 0)

        const errors = []
        const totalDataRows = data.length
        const isRowCountValid = totalDataRows <= maxRows
        if (!isRowCountValid) errors.push(`Máximo de ${maxRows} linhas de dados por arquivo.`)

        const detectedColumns = (head || []).map(h => String(h ?? '').trim())
        const wanted = requiredHeaders.map(canonicalize)
        const got = detectedColumns.map(canonicalize)
        const hasAllColumns = wanted.every(w => got.includes(w))

        if (!hasAllColumns) {
            const missing = requiredHeaders.filter(h => !got.includes(canonicalize(h)))
            errors.push(`Colunas obrigatórias faltando: ${missing.join(', ')}.`)
        }

        return {
            columns: detectedColumns,
            preview: data.slice(0, 5), // primeiras 5 linhas
            estimatedTotalLines: totalDataRows,
            errors,
            validations: { rows: isRowCountValid, columns: hasAllColumns }
        }
    } catch (e) {
        console.error(e)
        return {
            errors: ['Não foi possível ler a planilha. Verifique o arquivo.'],
            validations: { rows: false, columns: false }
        }
    }
}
