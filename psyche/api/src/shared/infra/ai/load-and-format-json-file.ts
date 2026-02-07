import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export function loadAndFormatJsonFile({ date, path }: { date: string; path: string }) {
  const rawJson = JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8'))
  const descriptionContextMap = new Map<string, string>()

  for (const feature of rawJson.features) {
    descriptionContextMap.set(
      feature.properties.instance_id,
      `data: ${date}, descrição: ${feature.properties.human_descr}, média da área: ${feature.properties.value_mean}, mínimo da área: ${feature.properties.value_min} e máximo da área: ${feature.properties.value_max}`,
    )
  }

  return Array.from(descriptionContextMap.values()).join('\n')
}
