import { createFileRoute } from '@tanstack/react-router'
import { Projects } from '@/components/organisms'

export const Route = createFileRoute('/_auth/$org/creator/projects/_projects-layout/imported/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Projects.Imported />
}
