import { createFileRoute } from '@tanstack/react-router'
import { Projects } from '@/components/organisms'

export const Route = createFileRoute('/_auth/$org/creator/projects/_projects-layout/my-projects/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Projects.List />
}
