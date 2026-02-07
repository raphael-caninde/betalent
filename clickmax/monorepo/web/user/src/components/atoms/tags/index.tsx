interface TagProps {
  tags?: { name: string; value: string }[]
  handleTag: (value: string) => void
}

export default function Tag({ tags = [], handleTag }: TagProps) {
  return (
    <ul className="flex flex-wrap gap-4">
      {tags.map(({ name, value }) => (
        <li
          className="flex max-w-max items-center gap-3 rounded-[32px] bg-details-hover2 px-4 py-[7px] font-medium text-sm text-subtitle"
          key={value}
        >
          <button
            className="flex h-4 w-4 items-center justify-center"
            type="button"
            onClick={() => handleTag(value)}
          >
            <svg
              width="6"
              height="6"
              viewBox="0 0 6 6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4.88661 1.11334L1.11328 4.88668"
                stroke="#7A8696"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.88661 4.88668L1.11328 1.11334"
                stroke="#7A8696"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {name}
        </li>
      ))}
    </ul>
  )
}
