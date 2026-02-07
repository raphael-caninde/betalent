export abstract class StatusController {
  /**
   * Indicates if is loading
   */
  isLoading = false
  /**
   * Indicates if has success
   */
  isSuccess = false
  /**
   * Indicates if has error
   */
  isError = false
  /**
   * Internal variable, do not modify or use it
   */
  __error: string | null = null
  /**
   * Internal variable, do not modify or use it
   */
  __listenerIsInitialized = false
  /**
   * Indicates if should invalidate data
   */
  shouldInvalidate = false

  /**
   * Error message
   */
  get error() {
    return this.__error
  }
  set error(error: string | null) {
    this.__error = error
    this.isError = !!error
  }

  /**
   * set **error** to `null`, **isLoading** to `true` and **isSuccess** to `false`
   */
  __prepareFetch() {
    this.error = null
    this.isLoading = true
    this.isSuccess = false
  }
}
