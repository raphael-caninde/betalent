export function checkLeadsInLists (selectedList, listAll) {
  return selectedList.reduce((acc, item) => {
    const id = typeof item === 'object' ? item.id : item
    const foundItem = listAll.find(listItem => listItem.id === id)
    return acc + (foundItem?.leadsCount || 0)
  }, 0)
}
