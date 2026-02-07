import { cn } from '@/utils/classnames'
import { Spinner } from '@/components/atoms'

export default function Button ({ children, className, isLoading, ...props }) {
  return (
    <button type="button" {...props} className={cn('btn flex justify-center items-center relative', className)}>
        <div className='pointer-events-none h-full absolute m-auto flex items-center justify-center left-0 right-0 top-0'>
          <Spinner className={`h-4 w-4 mr-0 transition-opacity ${isLoading ? 'opacity-1' : 'opacity-0'}`}/>
        </div>
        <div className={`btn-content flex justify-center items-center transition-opacity ${isLoading ? 'opacity-0' : 'opacity-1'}`}>
          {children}
        </div>
    </button>
  )
}
