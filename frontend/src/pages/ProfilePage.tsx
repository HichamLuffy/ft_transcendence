import Loading from '@/components/Loading'
import React, { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { customFetch } from '@/lib/utils'
import { useToast } from '@/providers/ToastProvider'
import { MapPin, Settings, UserPlus } from 'lucide-react'
import Button from '@/components/common/Button'

interface UserProfile {
  full_name: string
  bio: string | null
  image_url: string | null
  country: string | null
  id: string
  user_id: string
}

function ProfilePage() {
  const { id } = useParams()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return
      try {
        setLoading(true)
        const res = await customFetch(`/users/${id}`)
        setUser(res.data || null)
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not fetch profile", "error")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [id])

  if (loading) {
    return <Loading className='h-full' message='Loading User Profile' />
  }

  if (!user) {
    return <Navigate to="/home" />
  }

  return (
    <div className='p-2 md:p-6'>
      <div className='bg-card rounded-2xl shadow-xs border overflow-hidden'>
        <div
          className='w-full h-48 md:h-64 relative bg-muted'
          style={{
            backgroundImage: "url('/blob-2.svg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className='w-28 h-28 md:w-36 md:h-36 overflow-hidden rounded-full border-4 border-background absolute -bottom-14 left-6 shadow-md bg-background'>
            <img 
              src={user.image_url || "/default.png"} 
              className='w-full h-full object-cover' 
              alt={user.full_name}
            />
          </div>
        </div>

        <div className='pt-16 pb-6 px-6 flex flex-col md:flex-row md:items-center justify-between gap-4'>
          <div>
            <h1 className='text-xl md:text-2xl font-bold tracking-tight'>{user.full_name}</h1>
            {user.country && (
              <div className='flex items-center text-muted-foreground gap-1.5 mt-1 text-sm'>
                <MapPin size={16} />
                <span>{user.country}</span>
              </div>
            )}
          </div>

          <div className='flex items-center gap-2'>
            <Button className='border shadow-sm flex items-center gap-2' variant='secondary'>
              <Settings size={16} />
              <span>Settings</span>
            </Button>
            <Button className='border shadow-sm flex items-center gap-2' variant='primary'>
              <UserPlus size={16} />
              <span>Add friend</span>
            </Button>
          </div>
        </div>
      </div>

      <div className='mt-6 bg-card rounded-2xl shadow-xs border p-6'>
        <h2 className='font-semibold text-lg mb-3'>About</h2>
        <p className='text-muted-foreground text-sm leading-relaxed whitespace-pre-line'>
          {user.bio || "No bio provided yet."}
        </p>
      </div>
    </div>
  )
}

export default ProfilePage