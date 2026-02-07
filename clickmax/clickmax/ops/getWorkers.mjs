import queueSpecs from '../lib/config/queueSpecs.js'

console.log(Object.entries(queueSpecs).map(([key, values]) =>
  Object.keys(values).map(value => `${key}:${value}`),
).flat().join(' '))
