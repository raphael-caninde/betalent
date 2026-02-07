export type Generic = {
  title: string
  total: number
  event_id: number
  type: 'generic'
  parent_id: null | number
  tag_id: number
  owner_id: number
  name: string
  image: number
}

export type Subtype = {
  title: string
  total: number
  event_id: number
  type: 'subType'
  parent_id: number
  owner_id: number
  name: string
  image: number
  images: number[]
  generics: { [key: string]: Generic[] }
}

export type MainType = {
  title: string
  event_id: number
  type: 'mainType'
  parent_id: null
  images?: number[]
  subtypes: { [key: string]: Subtype[] }
  generics: { [key: string]: Generic[] }
  tag_id: number
  total: number
  owner_id?: number
  name?: string
  image?: number
}

interface TotalImages {
  tag: string
  total: {
    creator: string
    total: number
  }[]
}

interface SubtypeEntry {
  secondary: string | null
  totalImages: TotalImages[]
}

export class EventsAggregator {
  public aggregateGeneric(genericsArray: Generic[], newGeneric: Generic) {
    const existingGeneric = genericsArray.find(
      (gen) =>
        gen.owner_id === newGeneric.owner_id &&
        gen.tag_id === newGeneric.tag_id &&
        gen.name === newGeneric.name
    )

    if (existingGeneric) {
      existingGeneric.total += 1
    } else {
      genericsArray.push({
        ...newGeneric,
        total: 1,
      })
    }
  }

  public organizeDataByTags(data: MainType[]) {
    const result = data.map((entry) => {
      // Cria a estrutura base do resultado para cada entrada
      const resultEntry: Record<
        string,
        { hasSecondaryTags: boolean; imagesByTags: SubtypeEntry[] }
      > = {
        [entry.title]: {
          hasSecondaryTags: false,
          imagesByTags: [],
        },
      }

      // Processa os subtypes
      Object.keys(entry.subtypes).forEach((subtypeKey) => {
        const subtypeData = entry.subtypes[subtypeKey]

        // Marca que há tags secundárias
        resultEntry[entry.title].hasSecondaryTags = true

        // Cria a entrada para o subtype
        const subtypeEntry: SubtypeEntry = {
          secondary: subtypeKey,
          totalImages: [],
        }

        // Processa os generics dentro do subtype
        subtypeData.forEach((subtypeItem) => {
          Object.keys(subtypeItem.generics).forEach((genericKey) => {
            const genericData = subtypeItem.generics[genericKey]

            // Encontra ou cria a entrada para o generic
            let genericEntry = subtypeEntry.totalImages.find((item) => item.tag === genericKey)

            if (!genericEntry) {
              genericEntry = {
                tag: genericKey,
                total: [],
              }
              subtypeEntry.totalImages.push(genericEntry)
            }

            // Adiciona o total por creator
            genericData.forEach((genericItem) => {
              let creatorEntry = genericEntry?.total.find(
                (item) => item.creator === genericItem.name
              )

              // Verifica se o creator já existe
              if (!creatorEntry) {
                creatorEntry = {
                  creator: genericItem.name,
                  total: 0,
                }
                genericEntry?.total.push(creatorEntry)
              }

              // Adiciona o total corretamente
              creatorEntry.total = Math.max(creatorEntry.total, genericItem.total)
            })
          })
        })

        // Adiciona o subtype ao array de tags
        resultEntry[entry.title].imagesByTags.push(subtypeEntry)
      })

      // Processa os generics diretamente no mainType, se não estiver no subtype
      Object.keys(entry.generics).forEach((genericKey) => {
        const genericData = entry.generics[genericKey]

        // Cria a entrada para o generic
        const genericEntry: SubtypeEntry = {
          secondary: null,
          totalImages: [],
        }

        // Encontra ou cria a entrada para o generic
        let totalImagesEntry = genericEntry.totalImages.find((item) => item.tag === genericKey)

        if (!totalImagesEntry) {
          totalImagesEntry = {
            tag: genericKey,
            total: [],
          }
          genericEntry.totalImages.push(totalImagesEntry)
        }

        // Adiciona o total por creator
        genericData.forEach((genericItem) => {
          let creatorEntry = totalImagesEntry?.total.find(
            (item) => item.creator === genericItem.name
          )

          // Verifica se o creator já existe
          if (!creatorEntry) {
            creatorEntry = {
              creator: genericItem.name,
              total: 0,
            }
            totalImagesEntry?.total.push(creatorEntry)
          }

          // Adiciona o total corretamente
          creatorEntry.total = Math.max(creatorEntry.total, genericItem.total)
        })

        // Adiciona o generic ao array de tags
        resultEntry[entry.title].imagesByTags.push(genericEntry)
      })

      return resultEntry
    })

    return result
  }
}
