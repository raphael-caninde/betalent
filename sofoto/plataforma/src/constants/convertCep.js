function converterObjeto(objeto) {
	const inicio = objeto['Inicio'].split(' à ')
	const novoObjeto = {
		city: objeto['CIDADE'],
		start: inicio[0],
		end: inicio.length > 1 ? inicio[1] : '',
		send: objeto['S/N'] === 'NÃO' ? false : true,
	}
	return novoObjeto
}

/* https://tableconvert.com/csv-to-json */
