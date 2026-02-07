'use client'

export default function Table ({ rows }) {
  return (
    <div>
      <div className="flex flex-col gap-8">
        {rows?.map((items) => {
          return (
            <div key={Math.random()} className="group/row flex items-center bg-white rounded-2xl py-8 px-6 border-4 border-white hover:border-details-line2">
              {items?.map(({ item }) => {
                return item
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
