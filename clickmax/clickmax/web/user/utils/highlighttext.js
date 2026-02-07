export function highlightText (text, term) {
  const regex = new RegExp(`(${term})`, 'gi')
  const textParts = text.split(regex)

  return textParts.map((part, index) =>
    part.toLowerCase() === term.toLowerCase()
      ? (
          <span key={index} className="font-bold">
            {part}
          </span>
        )
      : (
          part
        )
  )
}
