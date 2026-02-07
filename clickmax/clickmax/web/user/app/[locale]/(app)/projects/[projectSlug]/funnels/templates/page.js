import { TemplatesFunnelV2 } from '@/components/organisms/App'

export async function generateMetadata () {
  return {
    title: 'Templates',
  }
}

export default function TemplatePage () {
  return (
    <div className='content-container'>
      <TemplatesFunnelV2.Header/>

      <div className='content-section'>
        <TemplatesFunnelV2.Body/>
      </div>
    </div>
  )
}
