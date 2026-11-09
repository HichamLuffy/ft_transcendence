
import { Link, Outlet, useNavigate } from 'react-router'

import { ArrowLeft } from 'lucide-react'
import Button from './common/Button'

function LegalsLayout() {
    const navigate = useNavigate()
  return (
    <main className='max-w-350  bg-white/90 mx-auto p-10 h-screen'>
        <div className='flex justify-between items-center border-b p-4 flex-wrap space-y-4'>
            <div>
                <Button onClick={() => navigate(-1)} className='flex' variant={"ghost"} ><ArrowLeft /> Go back</Button>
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