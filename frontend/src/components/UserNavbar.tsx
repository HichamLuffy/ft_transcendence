import Button from './common/Button'
import { Bell } from 'lucide-react'
import { useAuth } from '@/providers/AuthProvider'
import { Link } from 'react-router'

function UserNavbar() {
    const { user } = useAuth()

    return (
        <div className='flex items-center gap-3'>
            <button
                aria-label="Notifications"
                className='relative w-8 h-8 p-1 rounded-full hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            >
                <Bell className='w-full h-full' />
                {true && <span className='absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-destructive' />}
            </button>

            <button
                aria-label="Open profile menu"
                className='overflow-hidden h-8 w-8 rounded-full shrink-0 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            >
                <Link to={`/profile/${user?.user_id}`}>
                <img
                    src={user?.image_url || "/default.png"}
                    referrerPolicy="no-referrer"
                    alt={user?.full_name ? `${user.full_name}'s avatar` : "User avatar"}
                    className='w-full h-full object-cover'
                />
                </Link>
                
            </button>
        </div>
    )
}

export default UserNavbar