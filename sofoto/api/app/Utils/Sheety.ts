import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'
import { DateTime } from 'luxon'

import Client from 'App/Models/Client'
import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import Team from 'App/Models/Team'

function calculateImageCount(orderImages, photographerIds) {
  return photographerIds.reduce((count, photographerId) => {
    const matchingImages = orderImages.filter((image) => image.ownerId === photographerId)
    const imageCount = matchingImages.map((image) => image.$extras.images.split(',')).flat().length

    return count + imageCount
  }, 0)
}

export async function insertInSheety({
  client,
  imagesList,
  orderImages,
  team,
  order,
  groupImagesList,
}: {
  client: Client
  imagesList: string
  orderImages: Array<Image>
  team: Team
  order: Order
  groupImagesList: string
}) {
  if (team.id === 2) {
    const data = {
      'data': `${DateTime.now().toLocaleString(DateTime.DATETIME_SHORT)}`,
      'nomeDoCliente': client.name,
      'descritivoDaVenda': `${
        orderImages.map((image) => image.$extras.images.split(',')).flat().length
      } fotos digitais`,
      'valorFinal': order.value,
      'fotógrafo [gustavo]': calculateImageCount(orderImages, [9]) || 0,
      'fotógrafo [anderson]': calculateImageCount(orderImages, [8, 5]) || 0,
      'fotógrafo [marcosAlexandre]': calculateImageCount(orderImages, [10]) || 0,
      'fotografo [bruna]': calculateImageCount(orderImages, [29]) || 0,
      'listaDeFotos': `${imagesList}`,
      'grupoDeImagens': `${groupImagesList}`,
    }

    await axios.post(
      Env.get('SHEETY_URL_BASE'),
      {
        sofoto: data,
      },
      { headers: { 'Content-Type': 'application/json' } }
    )

    return
  }

  let teamPhotographers = team.users.filter(
    (user) => user.role === 'photographer' || user.role === 'admin'
  )

  teamPhotographers = teamPhotographers.filter((photographer) =>
    orderImages.some((image) => image.ownerId === photographer.id)
  )

  const data = {
    data: `${DateTime.now().toLocaleString(DateTime.DATETIME_SHORT)}`,
    time: team.name,
    nomeDoCliente: client.name,
    descritivoDaVenda: `${
      orderImages.map((image) => image.$extras.images.split(',')).flat().length
    } fotos digitais`,
    valorFinal: order.value,
    listaDeFotos: `${imagesList}`,
    f1: calculateImageCount(orderImages, [teamPhotographers[0]?.id]) || 0,
    f2: calculateImageCount(orderImages, [teamPhotographers[1]?.id]) || 0,
    f3: calculateImageCount(orderImages, [teamPhotographers[2]?.id]) || 0,
  }

  await axios.post(
    Env.get('SHEETY_MARKETPLACE_URL_BASE'),
    {
      marketPlace: data,
    },
    { headers: { 'Content-Type': 'application/json' } }
  )

  return
}
