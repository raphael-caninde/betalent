export default function Printf(string: string, ...args: Array<string | number>) {
  const output = string

  let argIndex = 0

  return output.replace(/%d/g, function () {
    return args[argIndex++].toString()
  })
}
