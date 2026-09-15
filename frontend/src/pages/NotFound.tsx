import Card from '@/components/common/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

function NotFound() {
  return (
    <section className='h-screen w-full flex items-center justify-center'>
        <Card className='p-5 text-center space-y-2 bg-transparent border-none'>
            <h1 className='text-2xl font-bold'>404 Not Found</h1>
            <p className='text-secondary-foreground'>The page you are looking for does not exist
                 or has been removed</p>
            <Link to={"/home"} className='underline font-bold text-sm text-primary'><ArrowLeft className='inline' size={16} /> Go Home</Link>
        </Card>
    </section>
  )
}

export default NotFound