const between = (number, min, max) => {
  return number >= min && number <= max
}

export function ApplicationFee(value: number) {
  if (between(value, 10, 25)) {
    return 1
  }

  if (between(value, 26, 50)) {
    return 2
  }

  if (between(value, 51, 75)) {
    return 3
  }

  if (between(value, 76, 100)) {
    return 4
  }

  if (between(value, 101, 125)) {
    return 5
  }

  if (between(value, 126, 150)) {
    return 6
  }

  if (between(value, 151, 175)) {
    return 7
  }

  if (between(value, 176, 200)) {
    return 8
  }

  if (value > 200) {
    return 10
  }

  return 1
}
