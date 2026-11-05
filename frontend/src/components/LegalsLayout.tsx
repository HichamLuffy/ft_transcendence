import React from 'react'
import { Link, Outlet } from 'react-router'
import Button from './common/Button'
import { ArrowLeft } from 'lucide-react'

function LegalsLayout() {
  return (
    <main className='max-w-350  bg-white/90 mx-auto p-10 h-screen'>
        <div className='flex justify-between items-center border-b p-4 flex-wrap space-y-4'>
            <div>
                <Link to={"/home"} className='flex underline' ><ArrowLeft /> Go back</Link>
            </div>
            <div>
                <h1 className='text-3xl font-bold'>Legals Page</h1>
            </div>
            <div className='flex gap-6'>
                <Link to={"/legals/privacy-policy"} className='text-primary font-bold text-lg underline'>Privacy Policy</Link>
                <Link to={"/legals/terms-of-usage"} className='text-primary font-bold text-lg underline'>Terms Of Usage</Link>
                <a href="/api/docs" className='text-primary font-bold text-lg underline'>API Documentation</a>
            </div>
        </div>
        <Outlet />
    </main>
  )
}

export default LegalsLayout