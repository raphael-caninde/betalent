const values = [10, 20, 30, 40, 50, 100, 200, 500, 1000, 5000]

export const resultsPerPage = {
  values,
  get formatted() {
    return values.map((result) => ({
      label: `${result} resultados por página`,
      value: result
    }))
  }
}
