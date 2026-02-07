export function roundToTwo(num: number) {
  //@ts-expect-error - https://stackoverflow.com/a/18358056
  return +`${Math.round(`${num}e+2`)}e-2`
}

export function randomRange(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min)
}
