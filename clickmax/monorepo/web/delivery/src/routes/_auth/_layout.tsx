import { Button } from '@clickmax/ui'
import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { temisRepository } from '@/shared/api/temis-repository'
import { ClickMaxLogo, Logout } from '@/shared/ui/icons'
import { openLogoutModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/_layout')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()

  const { data } = temisRepository.useGetAllPurchasesDelivered()

  return (
    <div className="flex min-h-screen w-full [background:_linear-gradient(0deg,_rgba(0,_0,_0,_0.02)_0%,_rgba(0,_0,_0,_0.02)_100%),_linear-gradient(180deg,_#F4F5F5_0%,_#FAFAFA_100%)]">
      <div className="flex w-full flex-col md:p-6">
        <div className="mb-4 flex w-full items-center justify-between gap-2 p-6 md:p-0">
          <ClickMaxLogo />

          <Button
            size="small"
            className="flex max-w-[180px] items-center justify-center gap-6 shadow-[0px_1px_1px_0px_rgba(0,_0,_0,_0.04),_0px_0px_0px_1px_rgba(0,_0,_0,_0.02)]"
            variant="outlined"
            onClick={() => {
              void openLogoutModal(navigate)
            }}
          >
            <div className="truncate">{data?.username}</div>
            <div>
              <Logout />
            </div>
          </Button>
        </div>

        <Outlet />
      </div>
    </div>
  )
}
