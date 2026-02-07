import { cn } from '@/utils/classnames'

export default function Footer ({ children, className }) {
  return (
    <footer className='content-footer'>
      <div className={cn('p-6 border-t border-details-line mt-auto w-full flex justify-between items-center', className)}>
      {children}
      </div>
    </footer>
  )
}
