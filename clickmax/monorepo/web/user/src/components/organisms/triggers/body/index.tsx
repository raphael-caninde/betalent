import useRouterHook from '@/hook/use-router'
import DomainList from './domain-list'

export default function Body() {
  const { isWhatsappTriggers } = useRouterHook()

  return (
    <div className="flex w-full items-center justify-center">
      {isWhatsappTriggers ? (
        <p className="text-center font-semibold text-lg">Em desenvolvimento...</p>
      ) : (
        <DomainList />
      )}
    </div>
  )
}
