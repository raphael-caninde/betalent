export function redirectPage({ isCustom, id }: { isCustom?: boolean; id?: string }) {
  if (isCustom) {
    window.parent.postMessage(
      {
        shouldUpSellRedirect: true,
      },
      '*',
    )
  } else {
    window.location.href = `/obrigado/${id}`
  }
}
