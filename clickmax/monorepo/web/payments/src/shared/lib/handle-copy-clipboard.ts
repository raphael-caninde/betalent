export const handleCopyToClipboard = (text: string) => {
  try {
    void navigator.clipboard.writeText(text)
  } catch (_e) {}
}
