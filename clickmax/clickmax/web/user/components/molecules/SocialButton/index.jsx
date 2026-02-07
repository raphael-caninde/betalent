import { Button, Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

const socialClasses = cn(`
border border-details-outline bg-transparent
w-full flex flex-row items-center justify-center gap-2 
font-medium text-sm text-heading
`
)

function Google (props) {
  return (
    <Button className={socialClasses} {...props}>
      <Icons.Google />
      Google
    </Button>
  )
}

function Facebook (props) {
  return (
    <Button className={socialClasses} {...props}>
      <Icons.Facebook />
      Facebook
    </Button>
  )
}

function Apple (props) {
  return (
    <Button className={socialClasses} {...props}>
      <Icons.Apple />
      Apple
    </Button>
  )
}

export default { Google, Facebook, Apple }
