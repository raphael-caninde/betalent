import { TemplateFunnelDetails } from '@/components/organisms/App'

export default function TemplateDetailsFunnel () {
  return (
    <div className='content-container'>
      <TemplateFunnelDetails.Header />

      <div className='w-full p-0 flex flex-col justify-between min-h-[600px]'>
        <TemplateFunnelDetails.Body />
      </div>
    </div>
  )
}
