import { TemplatePageDetails } from '@/components/organisms/App'

export default function TemplateDetailsPage () {
  return (
    <div className='content-container'>
      <TemplatePageDetails.Header />
      <div className='w-full p-0 flex flex-col justify-between min-h-[600px]'>
        <TemplatePageDetails.Body />
      </div>
    </div>
  )
}
