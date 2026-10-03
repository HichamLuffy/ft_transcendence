import React from 'react'

function SplittedPage({left, right}: {left: React.ReactNode, right: React.ReactNode}) {
  return (
    <main className='flex h-screen'>
        <section className='flex-1 bg-white'>
            {left}
        </section>
        <section className='w-1/4 bg-background max-lg:hidden' >
            {right}
        </section>
    </main>
  )
}

export default SplittedPage