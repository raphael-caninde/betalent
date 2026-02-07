import ExcelJS from 'exceljs'
import { MODEL_HEADERS, MODEL_EXAMPLE } from './varsUtils'

export async function downloadXlsxTemplate(
    filename = 'Importacao_Pacientes_Aura_Psi.xlsx',
    headers = MODEL_HEADERS,
    exampleRow = MODEL_EXAMPLE
) {
    // Força exatamente 14 colunas
    if (headers.length !== 14) {
        throw new Error(`O modelo deve ter exatamente 14 colunas, mas recebeu ${headers.length}.`)
    }

    const wb = new ExcelJS.Workbook()
    wb.creator = 'Aura Psi'
    wb.created = new Date()

    const ws = wb.addWorksheet('Modelo', {
        properties: { defaultRowHeight: 18 },
        views: [{ state: 'frozen', ySplit: 1 }]
    })

    // Define colunas (a largura em px será aplicada logo abaixo)
    ws.columns = headers.map(h => ({
        header: h,
        key: h,
        width: 10 // placeholder; já será substituído por px
    }))

    // 🔒 Largura fixa de ~390px para TODAS as colunas (as do header)
    setAllColumnsPixelWidth(ws, 390)

    // =========================
    //   Cabeçalho estilizado
    // =========================
    const headerRow = ws.getRow(1)
    headerRow.font = { name: 'Inter', bold: true, color: { argb: 'FFFFFFFF' } }
    headerRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: false }
    headerRow.height = 22

    for (let col = 1; col <= headers.length; col++) {
        const cell = headerRow.getCell(col)
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF5D5DD6' } } // azul
        cell.border = allThinBorders()
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: false }
    }

    // =========================
    //  Linha de exemplo (dados)
    // =========================
    const data = Array.isArray(exampleRow) && exampleRow.length
        ? exampleRow
        : new Array(headers.length).fill('')
    const row = ws.addRow(data)
    row.eachCell(c => {
        c.font = { name: 'Inter' }
        c.border = allThinBorders()
        c.alignment = { vertical: 'middle', horizontal: 'left', wrapText: false, indent: 1 }
        // fundo branco explícito para não-header
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } }
    })

    // =========================
    //        Formatos
    // =========================
    const colIndex = (title) => headers.findIndex(h => h === title) + 1
    const birthIdx = colIndex('Nascimento')
    const timeIdx  = colIndex('Horário')
    const valueIdx = colIndex('Valor combinado')

    if (birthIdx) ws.getColumn(birthIdx).numFmt = 'dd/mm/yyyy'
    if (timeIdx)  ws.getColumn(timeIdx).numFmt  = 'hh:mm'
    if (valueIdx) ws.getColumn(valueIdx).numFmt = '#,##0.00'

    // =========================
    //     Dropdowns (Listas)
    // =========================
    const MAX_ROWS = 1000
    const idx = (t) => headers.findIndex(h => h === t) + 1

    // Listas (em PT-BR, padronizadas em snake_case)
    const LISTS = {
        pais: ['BR', 'ES', 'US'],
        diaSemana: ['Segunda', 'Terca', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
        recorrenciaSessao: ['Semanal', 'Quinzenal', 'Mensal', 'Livre'],
        simNao: ['Sim', 'Nao'],
        envioLembreteSessaoTiming: [
            '36h antes da sessão', 
            '24h antes da sessão', 
            '12h antes da sessão', 
            '1h antes da sessão', 
            '30min antes da sessão'
        ],
        recorrenciaPagamento: ['Por sessao', 'Semanal', 'Quinzenal', 'Mensal'],
        envioCobrancaTiming: [
            '24h antes da sessao',
            'Logo apos a sessao',
            'Junto com a sessao',
            'Início do mes atual',
            'Meio do mes atual',
            'Fim do mes atual',
            'Início mes seguinte'
        ],
    }

    // Mapeia colunas → listas (corrigido: usar chaves corretas)
    const mapValidations = [
        { title: 'País', list: LISTS.pais },
        { title: 'Dia da semana que o paciente vai (geralmente)', list: LISTS.diaSemana },
        { title: 'Recorrência das sessões', list: LISTS.recorrenciaSessao },
        { title: 'Enviar lembrete de sessão automático (sim/não)', list: LISTS.simNao },
        { title: 'Enviar lembrete', list: LISTS.envioLembreteSessaoTiming },
        { title: 'Recorrência do pagamento', list: LISTS.recorrenciaPagamento },
        { title: 'Enviar mensagem de cobrança automática (sim/não)', list: LISTS.simNao },
        { title: 'Enviar cobrança', list: LISTS.envioCobrancaTiming }
    ]

    mapValidations.forEach(({ title, list }) => {
        const i = idx(title)
        if (!i) return
        addDropdown(ws, i, list, MAX_ROWS, {
            promptTitle: title,
            prompt: `Selecione um valor da lista para "${title}".`
        })
    })

    // Gera e baixa
    const buf = await wb.xlsx.writeBuffer()
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** Bordas finas padrão */
function allThinBorders() {
    return { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
}

/** Converte pixels → largura de coluna do Excel. */
function pxToExcelWidth(px) {
    if (px <= 0) return 0
    if (px < 12) return Math.round((px / 12) * 100) / 100
    return Math.round(((px - 5) / 7) * 100) / 100
}

/** Define todas as colunas da planilha com a mesma largura (em px). */
function setAllColumnsPixelWidth(worksheet, px) {
    const w = pxToExcelWidth(px)
    worksheet.columns.forEach(col => { col.width = w })
}

/** Converte número (1=A, 2=B, …) para letra de coluna do Excel. */
function numToCol(n) {
    let s = ''
    while (n > 0) {
        const m = (n - 1) % 26
        s = String.fromCharCode(65 + m) + s
        n = Math.floor((n - 1) / 26)
    }
    return s
}

/**
 * Adiciona validação de lista (dropdown) em uma coluna.
 */
function addDropdown(worksheet, colIndex, list, maxRows = 1000, opts = {}) {
    const col = numToCol(colIndex)
    const range = `${col}2:${col}${maxRows}`
    const formula = `"${list.join(',')}"` // lista inline
    worksheet.dataValidations.add(range, {
        type: 'list',
        allowBlank: opts.allowBlank ?? true,
        formulae: [formula],
        showErrorMessage: true,
        errorStyle: 'warning',
        errorTitle: 'Valor inválido',
        error: 'Escolha um valor disponível na lista.',
        showInputMessage: !!(opts.promptTitle || opts.prompt),
        promptTitle: opts.promptTitle || undefined,
        prompt: opts.prompt || undefined
    })
}
