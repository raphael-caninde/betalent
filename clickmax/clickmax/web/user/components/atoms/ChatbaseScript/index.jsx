'use client'

import { useRouter } from '@/hooks'
import Script from 'next/script'

export default function ChatbaseScript () {
  const { isLogin } = useRouter()

  if (isLogin || typeof window === 'undefined') return <></>

  return (
    <>
      <Script id="chatbot-config" strategy="beforeInteractive">
        {`
          window.embeddedChatbotConfig = {
            chatbotId: "KsZnmeVvc1idZBt-wkvpe",
            domain: "www.chatbase.co"
          };
        `}
      </Script>

      <Script
        src="https://www.chatbase.co/embed.min.js"
        chatbotId="KsZnmeVvc1idZBt-wkvpe"
        domain="www.chatbase.co"
        strategy="lazyOnload"
      />
    </>
  )
}
