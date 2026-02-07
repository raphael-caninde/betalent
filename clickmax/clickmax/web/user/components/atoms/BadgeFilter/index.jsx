import { Icons } from '@clickmax/ui'

export default function BadgeFilter ({ item, onClick, type }) {
  return (
        <div
          className="flex bg-gray-100 gap-2 px-4 py-2 rounded-full items-center"
        >
          <button
            type="button"
            onClick={onClick}
          >
            <Icons.Close width={8} height={8} className='stroke-gray-500' />
          </button>
          <p className="text-[10px] font-bold leading-[160%] uppercase text-gray-500">
            {type} {item.name}
          </p>
        </div>
  )
}
