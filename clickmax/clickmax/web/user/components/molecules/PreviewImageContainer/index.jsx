'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Icons } from '@/components/atoms'

export const PreviewImageContainer = ({
  preview,
  type,
  removeImage,
  id,
}) => {
  const [thumbnail, setThumbnail] = useState(null)

  const handleRemovePreview = () => {
    if (type === 'video') {
      setThumbnail(null)
    }

    removeImage()
  }

  return (
    <div
      className='relative h-full max-w-[295px]'
    >
      <label htmlFor={id}>
        {type === 'image'
          ? (
          <Image
            src={preview}
            alt="Preview"
            className='w-auto h-auto object-cover rounded-lg min-w-[295px] min-h-[140px]'
          />
            )
          : (
          <>
            {thumbnail && (
              <Image
                src={thumbnail}
                controls
                width="295"
                height="170"
                alt="tumb"
                className='w-auto h-auto object-cover rounded-lg z-10'
              />
            )}
          </>
            )}
      </label>
      <button
        onClick={() => handleRemovePreview()}
        className='absolute top-2 right-2 bg-black-base p-2 rounded-full cursor-pointer'
      >
        <Icons.DeleteIcon2 />
      </button>
    </div>
  )
}
