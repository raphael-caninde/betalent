/**
 * Remove acentos, espaços extras e converte para minúsculas.
 * @param {string} s A string a ser normalizada.
 * @returns {string}
 */
function canonicalize(s) {
    return (s || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ').trim().toLowerCase()
}

/**
 * Divide uma linha de CSV, tratando valores entre aspas.
 * @param {string} line A linha do CSV.
 * @returns {string[]}
 */
function safeSplit(line) {
    const out = []
    let cur = '', inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
        const c = line[i]
        if (c === '"') {
            if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; continue }
            inQuotes = !inQuotes
            continue
        }

        if (c === ',' && !inQuotes) { out.push(cur); cur = ''; continue }
        cur += c
    }

    out.push(cur)
    return out.map(v => v.trim())
}
  
/**
 * Processa um arquivo CSV para validação e pré-visualização.
 * @param {File} file O arquivo CSV.
 * @param {string[]} requiredHeaders Lista de cabeçalhos obrigatórios.
 * @param {number} maxRows Número máximo de linhas de dados.
 * @returns {Promise<object>} Um objeto com os dados parseados e resultados da validação.
 */
export async function parseAndValidateCsv(file, requiredHeaders, maxRows) {
    const text = await file.text()
    const errors = []
    const [head, ...rows] = text.split(/\r?\n/).filter(Boolean)
  
    // Validação de Linhas
    const totalDataRows = rows.length
    const isRowCountValid = totalDataRows <= maxRows
    if (!isRowCountValid) {
        errors.push(`Máximo de ${maxRows} linhas de dados por arquivo.`)
    }
  
    // Validação de Cabeçalho
    if (!head) {
        errors.push('Não foi possível encontrar o cabeçalho no arquivo CSV.')
        return { errors, validations: { rows: isRowCountValid, columns: false } }
    }
  
    const detectedColumns = safeSplit(head)
    const wanted = requiredHeaders.map(canonicalize)
    const got = detectedColumns.map(canonicalize)
    const hasAllColumns = wanted.every(w => got.includes(w))
  
    if (!hasAllColumns) {
        const missing = requiredHeaders.filter(h => !got.includes(canonicalize(h)))
        errors.push(`Colunas obrigatórias faltando: ${missing.join(', ')}.`)
    }
  
    return {
        columns: detectedColumns,
        preview: rows.slice(0, 5).map(safeSplit),
        estimatedTotalLines: totalDataRows,
        errors,
        validations: {
            rows: isRowCountValid,
            columns: hasAllColumns
        }
    }
}