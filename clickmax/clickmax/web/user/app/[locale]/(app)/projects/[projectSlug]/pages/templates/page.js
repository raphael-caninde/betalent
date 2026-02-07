import { TemplatesPage } from '@/components/organisms/App'

export async function generateMetadata () {
  return {
    title: 'Templates',
  }
}

export default function TemplatePage () {
  return (
    <div className='content-container'>
      <TemplatesPage.Header />
      <div className='w-full p-0 flex flex-col justify-between min-h-[600px]'>
        <TemplatesPage.Body />
      </div>
    </div>
  )
}
