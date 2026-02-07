export function createWrapperAndAppendToBody(wrapperId: string) {
  const currentWrapper = document.getElementById(wrapperId)

  const wrapperElement = currentWrapper ?? document.createElement('div')
  wrapperElement.setAttribute('id', wrapperId)
  document.body.appendChild(wrapperElement)

  return wrapperElement
}
