import { ViewWebhook } from '@/components/organisms/App'

export async function generateMetadata () {
  return {
    title: 'View Webhook',
  }
}

export default async function ViewWebhookPage () {
  return (
    <div className='content-container'>
      <ViewWebhook.Header />
      <div className='content-section'>
        <ViewWebhook.Body />
      </div>
    </div>
  )
}
