export { default as ChartCrosshair } from './chart-crosshair.vue'
export { default as ChartLegend } from './chart-legend.vue'
export { default as ChartSingleTooltip } from './chart-single-tooltip.vue'
export { default as ChartTooltip } from './chart-tooltip.vue'

export function defaultColors(count: number = 3) {
  const quotient = Math.floor(count / 2)
  const remainder = count % 2

  const primaryCount = quotient + remainder
  const secondaryCount = quotient
  return [
    ...Array.from(new Array(primaryCount).keys()).map(
      (i) => `hsl(var(--vis-primary-color) / ${1 - (1 / primaryCount) * i})`,
    ),
    ...Array.from(new Array(secondaryCount).keys()).map(
      (i) => `hsl(var(--vis-secondary-color) / ${1 - (1 / secondaryCount) * i})`,
    ),
  ]
}

export * from './interface'
