export default function Tag ({ tags = [], handleTag }) {
  return (
    <ul className='flex flex-wrap gap-4'>
      {tags.map(({ name, value }) => (
        <li
          className='bg-details-hover2 rounded-[32px] px-4 py-[7px] max-w-max text-subtitle text-sm font-medium flex items-center gap-3'
          key={value}
        >
          <button
            className='w-4 h-4 flex items-center justify-center'
            type="button"
            onClick={() => handleTag(value)}
          >
            <svg width="6" height="6" viewBox="0 0 6 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4.88661 1.11334L1.11328 4.88668" stroke="#7A8696" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4.88661 4.88668L1.11328 1.11334" stroke="#7A8696" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {name}
        </li>
      ))}
    </ul>
  )
}
