interface WaitForNodeOptions {
  timeout?: number
  checkInterval?: number
}

export async function waitForNodeWithPageId(
  nodes: readonly any[],
  pageId: string,
  nodeType: string,
  options: WaitForNodeOptions = {},
): Promise<void> {
  const { timeout = 2000, checkInterval = 5 } = options
  const start = Date.now()

  return new Promise<void>((resolve) => {
    function check() {
      const found = (Array.isArray(nodes) ? nodes : []).some(
        (n) => n.type === nodeType && 'pageId' in n.data && n.data.pageId === pageId,
      )
      if (found) return resolve()
      if (Date.now() - start > timeout) return resolve()
      setTimeout(check, checkInterval)
    }
    check()
  })
}
