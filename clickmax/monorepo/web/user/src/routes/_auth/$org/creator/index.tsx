import { createFileRoute } from '@tanstack/react-router'
import ProjectListBody from '@/components/organisms/projects/list'

export const Route = createFileRoute('/_auth/$org/creator/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="gradient-border-left-main min-h-screen rounded-3xl bg-[#F8F9FA] p-10">
      <ProjectListBody />
    </div>
  )
}
