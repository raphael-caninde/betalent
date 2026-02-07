import { APP_NAME } from '@/constants/appConfig'

export default class LocalStorage {
	// eslint-disable-next-line no-use-before-define
	private static _instance: LocalStorage

	// eslint-disable-next-line @typescript-eslint/no-empty-function
	private constructor() {}

	public static get instance(): LocalStorage {
		if (!LocalStorage._instance) {
			LocalStorage._instance = new LocalStorage()
		}

		return LocalStorage._instance
	}

	private _appName = APP_NAME

	public get appName() {
		return this._appName
	}

	private getKey(key: string) {
		return `${this.appName}/${key}`
	}

	public get<T = string>(key: string): T | null {
		let item = localStorage.getItem(this.getKey(key))

		try {
			if (item) {
				item = JSON.parse(item)
			}
		} catch (error) {
			//
		}

		return item as T | null
	}

	public set(key: string, value: unknown) {
		let newValue = value

		if (typeof newValue !== 'string') {
			newValue = JSON.stringify(newValue)
		}

		localStorage.setItem(this.getKey(key), newValue as string)
	}

	public remove(key: string) {
		localStorage.removeItem(this.getKey(key))
	}
}
