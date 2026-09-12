import React from 'react'

function DoubleSided({left, right}: {left: React.ReactNode, right: React.ReactNode}) {
  return (
    <section className='flex'>
        <div>
            {left}
        </div>
        <div>
            {right}
        </div>
        
    </section>
  )
}

export default DoubleSided