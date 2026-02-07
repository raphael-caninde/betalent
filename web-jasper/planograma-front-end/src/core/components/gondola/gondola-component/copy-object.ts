export function copyObject(object: any) {
  return JSON.parse(JSON.stringify(object))
}
