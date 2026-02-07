import { cloakerStepsActions } from '@/store/ducks/cloakerSteps'
import { Button, Icons } from '..'
import { cn } from '@/utils/classnames'

const className = {
  default: {
    text: 'text-details-line font-bold text-sm',
    icon: 'stroke-details-line',
    line: 'bg-details-line',
  },
  previous: {
    text: 'text-details-line font-bold text-sm',
    icon: 'stroke-primary-max fill-primary-max',
    line: 'bg-primary-max',
  },
  active: {
    text: 'text-heading font-bold text-sm',
    icon: 'stroke-primary-max',
    line: 'bg-details-line',
  }
}

export default function Stepper ({ items }) {
  return (
    <nav className="flex">
      <ol role="list" className={cn('flex items-center')}>
        {items.map((item, idx) => (
          <li key={item.id} className={cn('flex flex-col min-w-[202px] relative text-center ', className[item.status].text)} >
            <div className={cn('flex mr-[2px] gap-[2px] items-center relative  bottom-5')} style={{ left: 'calc(50% - 9px)' }}>
              <Button
                className="p-0"
                onClick={() => cloakerStepsActions.setStep(item.id)}>
                <Icons.Active
                className={cn(className[item.status].icon)}
                aria-hidden="true" />
              </Button>
              {idx !== items.length - 1 && (
                <div className={cn('h-[2px] w-full min-w-[178px]', className[item.status].line)} />
              )}
            </div>
            <span>{idx + 1}. {item.name}</span>
          </li>
        ))}
      </ol>
    </nav>
  )
}
