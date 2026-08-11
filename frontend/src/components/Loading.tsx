import { Loader2 } from 'lucide-react'
import React from 'react'

function Loading() {
  return (
    <div className='h-screen w-full flex items-center justify-center'>
      <div className=' overflow-hidden flex flex-col items-center'>
        <Loader2 size={52} className='animate-spin duration-75 transition-all ease-linear' />
       <p className='text-center font-bold text-4xl pointer-events-none select-none'>Loading</p>
      </div>
    </div>
  )
}

export default Loading