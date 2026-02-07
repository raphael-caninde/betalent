export function roundToTwo(num: number) {
  //@ts-expect-error - https://stackoverflow.com/a/18358056
  return +`${Math.round(`${num}e+2`)}e-2`
}
