export interface UserComponent {
  label: string
  slug: string
  media: string
  model: Record<string, string>
  css: string
}

export class UserComponentStore {
  private static key = 'user-components'

  static getAll(): UserComponent[] {
    const storedData = localStorage.getItem(UserComponentStore.key)
    return storedData ? (JSON.parse(storedData) as UserComponent[]) : []
  }

  static add(item: UserComponent): void {
    const items = UserComponentStore.getAll()
    items.push(item)
    localStorage.setItem(UserComponentStore.key, JSON.stringify(items))
  }

  static remove(slug: string): void {
    const items = UserComponentStore.getAll().filter((storedItem) => storedItem.slug !== slug)
    localStorage.setItem(UserComponentStore.key, JSON.stringify(items))
  }
}
