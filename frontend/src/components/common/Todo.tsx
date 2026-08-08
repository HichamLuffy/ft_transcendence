import React, { useState } from 'react'
import Card from './Card'

function Todo({what}: {what: string}) {
    const [hide, setHide] = useState(false)

    if (hide) return null;
  return (
    <Card className='bg-accent text-center'>
        <h1>To do</h1>
        <p>"{what}"</p>
        <button onClick={()=> setHide(true)} className='border bg-secondary p-1'>dismiss</button>
        <p className='text-xs text-secondary-foreground'>this is a temporary compoent for todos</p>
    </Card>
  )
}

export default Todo