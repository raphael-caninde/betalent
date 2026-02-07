import { Icons } from '@clickmax/ui'
import useCopyToClipboard from '@/shared/lib/use-copy-to-clipboard'
import Tooltip from '@/shared/ui/tooltip'

export const ExternalMemberAreaEvaluation = ({
  password,
  email,
  link,
}: {
  password: string
  email: string
  link: string
}) => {
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <div className="mt-9 flex w-full flex-col gap-6">
      <div className="flex w-full flex-col">
        <p className="mb-6 font-semibold text-base text-black-base">
          Área de membros externa para avaliação
        </p>
        {link ? (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">{link}</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(link || '', 0)}
              />
            </Tooltip>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">{link}</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(`${link}`, 0)}
              />
            </Tooltip>
          </div>
        )}
      </div>
      <div className="flex w-full flex-row gap-4">
        {email ? (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">Usuário</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(email || '', 0)}
              />
            </Tooltip>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">Usuário</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(`${email}`, 0)}
              />
            </Tooltip>
          </div>
        )}

        {password ? (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">Senha</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(password || '', 0)}
              />
            </Tooltip>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between rounded-full bg-gray-100 p-6">
            <p className="font-medium text-primary-500 text-sm">Senha</p>
            <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
              <Icons.Copy
                className="cursor-pointer stroke-primary-500"
                onClick={() => handleTooltipCopy(`${password}`, 0)}
              />
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  )
}
