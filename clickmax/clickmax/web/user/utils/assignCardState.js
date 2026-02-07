export function assignCardState (stateItems, orderItems) {
  const cardStateList = {}
  let isOpenAssigned = false

  for (let i = 0; i < orderItems.length; i++) {
    const card = orderItems[i]
    const index = i

    if (stateItems?.[card]) {
      cardStateList[card] = 'concluded'
    } else if (card === 'ready') {
      cardStateList[card] = 'blocked'
    } else if (index > 0 && stateItems?.[orderItems[index - 1]] && !isOpenAssigned) {
      cardStateList[card] = 'open'
      isOpenAssigned = true
    } else {
      cardStateList[card] = 'blocked'
    }
  }

  return cardStateList
}
