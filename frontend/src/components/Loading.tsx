import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import React from 'react'

function Loading({className, message = "Loading"}: {className?: string, message?: string} ) {
  return (
    <div className={cn("h-screen w-full flex items-center justify-center", className)}>
      <div className=' overflow-hidden flex flex-col items-center'>
        <Loader2 size={52} className='animate-spin duration-75 transition-all ease-linear' />
       <p className='text-center font-bold text-4xl pointer-events-none select-none'>{message}</p>
      </div>
    </div>
  )
}

export default Loading