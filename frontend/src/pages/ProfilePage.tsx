import Loading from '@/components/Loading'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { customFetch } from '@/lib/utils'
import { useToast } from '@/providers/ToastProvider'
import { Check, MapPin, MessageCircle, Minus, Settings, UserMinus2, UserPlus, UserX } from 'lucide-react'
import Button from '@/components/common/Button'
import { useAuth, type User } from '@/providers/AuthProvider'
import { deleteFriendship, sendFriendRequest } from '@/lib/friend-crud'
import Modal from '@/components/common/Modal'

import TripsTab from "@/components/trips/TripsTab"

interface UserProfile {
  full_name: string
  bio: string | null
  image_url: string | null
  country: string | null
}

interface Friendship {
  id: number
  status: string
  requester_id: string
  addresse_id: string
}

interface APIData {
  profile: UserProfile,
  friendship: Friendship | null
}

const countries: string[] = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
  "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Denmark",
  "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia",
  "Italy", "Japan", "Mexico", "Morocco", "Netherlands", "Other"
]


function EditProfileButton() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const { showToast } = useToast()

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    try {

      const form_data = new FormData(e.currentTarget)
      const image_file = form_data.get("image") as File | null

      if (image_file && image_file.size == 0)
        form_data.delete("image")
      else if (image_file && image_file.size > 3 * 1024 * 1024)
        throw new Error("image is too large (max 3MB)")

      const res = await customFetch("/users/me", {
        method: 'PATCH',
        body: form_data
      })

      if (!res.success) throw new Error(res.message)

      showToast(res.message)

      console.log(Object.fromEntries(form_data.entries()));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update profile")
    }


  }

  return (
    <>
      <Button onClick={() => setOpen(true)} className='border flex items-center gap-2 rounded-full' variant='secondary'>
        <Settings size={16} />
        <span>Edit profile</span>
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title='Edit profile'>
        <div className=''>
          <div>
            <h2 className='font-bold text-secondary-foreground text-lg'>Basic informations</h2>
            <form className='p-2 space-y-2' onSubmit={handleSubmit}>
              <div className='flex gap-2'>
                <div className='w-22 h-22 overflow-hidden rounded'>
                  <img src={user?.image_url || "/default.png"} alt="" className='w-full h-full object-cover' />
                </div>
                <div className='space-y-1'>
                  <label htmlFor="upload-image" className='block bg-primary text-primary-foreground text-center rounded-sm p-1'>Upload new</label>
                  <button type='button' disabled={user?.image_url == null} className=' text-destructive/80 p-1 bg-muted/10 border rounded-sm disabled:cursor-not-allowed'>Remove image</button>
                </div>
                <input type="file" hidden id='upload-image' accept="image/png, image/jpeg, .png, .jpg, .jpeg" name='image' />
              </div>

              <div className='flex w-full gap-4'>
                <div className='flex-1 flex flex-col'>
                  <label htmlFor="full-name" className='block text-sm text-muted-foreground mb-1'>
                    Full name
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.full_name}
                    className='w-full p-1 border rounded bg-secondary/40 block outline-none h-12'
                    id='full-name'
                    name='full_name'
                    required
                    maxLength={32}
                  />
                </div>

                <div className='flex-1 flex flex-col'>
                  <label htmlFor="country" className='block text-sm text-muted-foreground mb-1'>
                    Select country
                  </label>
                  <select
                    defaultValue={user?.country ?? ""}
                    name="country"
                    id="country"
                    className="w-full p-1 border rounded bg-secondary/60 block outline-none"
                  >
                    <option value="">Select country</option>
                    {countries.map((c) => (
                      <option value={c} key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className='flex-1 flex flex-col'>
                <label htmlFor="about" className='block text-sm text-muted-foreground mb-1'>
                  About
                </label>
                <input
                  type="text"
                  defaultValue={user?.bio || ""}
                  className='w-full p-1 border rounded bg-secondary/40 block outline-none h-12'
                  id='about'
                  name='bio'
                  maxLength={120}
                />
              </div>

              <div className='flex-1 flex flex-col'>
                <label htmlFor="about" className='block text-sm text-muted-foreground mb-1'>
                  Email (fix)
                </label>
                <input

                  defaultValue={user?.email}
                  className='w-full p-1 border rounded bg-secondary/40 block outline-none h-12 cursor-not-allowed'
                  id='about'
                  name='bio'
                  maxLength={120}
                  disabled
                />
              </div>
              <Button className='' type='submit' >Save changes</Button>
            </form>
          </div>

          <div className='w-fll h-1 bg-muted/80 my-2'></div>

          <div>
            <h2 className='font-bold text-secondary-foreground text-lg'>Change password</h2>
          </div>


        </div>


        {/* <div className='flex gap-2 justify-end border-t pt-6'>
          <Button onClick={() => setOpen(false)} variant={"ghost"}>cancel</Button>
          <Button>Save</Button>
        </div> */}
      </Modal>
    </>
  )
}


function FriendshipButton({ friendship, currUser, otherUser, onChange }: { friendship: Friendship | null, currUser: User, otherUser: string, onChange: (f: Friendship | null) => void }) {
  const [loading, setLoading] = useState(false)
  const { showToast } = useToast()

  const addFriend = async (option: "accept" | "send") => {
    try {
      setLoading(true)
      const res = await sendFriendRequest(otherUser)
      console.log(res.data);

      onChange(res.data as Friendship)
      showToast(option === "accept" ? "Request accepted successfuly" : "Request sent successfuly", "success")
    }
    catch (err) {
      showToast(err instanceof Error ? err.message : "request failed", "error")
    }
    finally {
      setLoading(false)
    }
  }

  const removeFriend = async (option: "reject" | "undfriend" | "cancel") => {
    try {
      setLoading(true)
      await deleteFriendship(friendship?.id as number)
      onChange(null)
      showToast(option === "reject" ? "Request has been rejected" : (option === "cancel" ? "Request has been canceled" : "You are no longer friends"))
    }
    catch (err) {
      showToast(err instanceof Error ? err.message : "request failed", "error")
    }
    finally {
      setLoading(false)
    }
  }

  if (!friendship)
    return (
      <Button onClick={async () => await addFriend("send")} disabled={loading} className='border flex items-center gap-2 rounded-full' variant='primary'>
        <UserPlus size={16} />
        <span>Add friend</span>
      </Button>
    )
  else if (friendship.status === "pending") {
    if (currUser.user_id == friendship.requester_id)
      return (
        <Button disabled={loading} onClick={async () => await removeFriend("cancel")} className='border flex items-center gap-2 rounded-full' variant='secondary'>
          <UserX size={16} />
          <span>Cancel request</span>
        </Button>
      )
    else {
      return (
        <div className='flex gap-2'>
          <Button disabled={loading} onClick={async () => await removeFriend("reject")} className='border flex items-center gap-2 rounded-full' variant='danger'>
            <Minus size={16} />
            <span>Reject</span>
          </Button>
          <Button onClick={async () => await addFriend("accept")} disabled={loading} className='border flex items-center gap-2 rounded-full' variant='secondary'>
            <Check size={16} />
            <span>Accept</span>
          </Button>
        </div>

      )
    }
  }
  else {
    return (
      <div className='flex gap-2'>
        <Button disabled={loading} onClick={async () => await removeFriend("undfriend")} className='border flex items-center gap-2 rounded-full' variant='danger'>
          <UserMinus2 size={16} />
          <span>Unfriend</span>
        </Button>
        <Button className='border flex items-center gap-2 rounded-full' variant='secondary'>
          <MessageCircle size={16} />
          <span>Chat</span>
        </Button>
      </div>

    )
  }

}


function ProfilePage() {
  const { id } = useParams()
  const [data, setData] = useState<APIData | null>(null)
  const [loading, setLoading] = useState(true)
  const { user: currUser } = useAuth()
  const { showToast } = useToast()

  //! Hicham Part
  const [activeTab, setActiveTab] = useState<"trips" | "places">("trips")


  useEffect(() => {
    // console.log(currUser);

    const fetchUser = async () => {
      if (!id) return
      try {
        setLoading(true)
        const res = await customFetch(`/users/${id}`)
        // console.log(res);

        setData(res.data || null)
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not fetch profile", "error")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [id, showToast])

  if (loading) {
    return <Loading className='h-full' message='Loading User Profile' />
  }

  if (!data) {
    return <Navigate to="/home" />
  }

  return (
    <div className=''>
      <div className='bg- rounded shadow-xs  overflow-hidden'>
        <div
          className='w-full h-48 md:h-64 relative bg-muted '
          // style={{
          //   backgroundImage: "url('https://loveincstatic.blob.core.windows.net/loveexploring/2020/Marrakech-full-guide/1Jemaa-el-Fna.jpg')",
          //   backgroundSize: 'cover',
          //   backgroundPosition: 'center',
          //   backgroundRepeat: 'no-repeat',
          // }}
        >
          <div className='w-28 h-28 md:w-36 md:h-36 overflow-hidden rounded-full border-4 border-background absolute -bottom-14 left-4 md:left-6 shadow-md bg-background'>
            <img
              src={data.profile.image_url || "/default.png"}
              className='w-full h-full object-cover'
              alt={data.profile.full_name}
            />
          </div>
        </div>

        <div className='pt-16  md:pt-20 pb-6 px-4 md:px-6 flex flex-col md:flex-row md:items-start justify-between gap-6'>
          <div className='max-w-sm flex flex-col gap-2'>
            <h1 className='text-xl md:text-2xl font-bold tracking-tight flex items-center gap-4'>
              {data.profile.full_name}
              <span className='text-xs py-1 px-4 bg-primary/5 border border-primary/90 rounded-full block text-primary'>
                Explorer
              </span>
            </h1>
            {data.profile.country && (
              <div className='flex items-center text-muted-foreground gap-1.5 text-sm'>
                <MapPin size={16} />
                <span>{data.profile.country}</span>
              </div>
            )}
            <p className='text-sm text-secondary-foreground'>{data.profile.bio}</p>

            <div className='flex gap-2'>
              <p className='text-sm text-secondary-foreground'>
                <span className='font-bold'>{42}</span> Friends
              </p>
              <p className='text-sm text-secondary-foreground'>
                <span className='font-bold'>{2}</span> Trips
              </p>
              <p className='text-sm text-secondary-foreground'>
                <span className='font-bold'>{3}</span> Places
              </p>
            </div>

          </div>

          <div className='flex items-center gap-2'>
            {
              currUser?.user_id == id ? (
                <EditProfileButton />
              ) : (
                <FriendshipButton friendship={data.friendship} currUser={currUser as User} otherUser={id as string} onChange={(f: Friendship | null) => {
                  setData(prev => {
                    if (!prev) return prev;
                    return {
                      profile: prev.profile,
                      friendship: f,
                    }
                  })
                }} />
              )
            }

          </div>
        </div>
        
        <div className="mt-6 bg- rounded-2xl   p-6">
        <div className="flex gap-6 border-b mb-4">
          <button
            onClick={() => setActiveTab("trips")}
            className={`pb-3 text-sm font-medium border-b-2 -mb-px ${
              activeTab === "trips"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground"
            }`}
          >
            Trips
          </button>
          <button
            onClick={() => setActiveTab("places")}
            className={`pb-3 text-sm font-medium border-b-2 -mb-px ${
              activeTab === "places"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground"
            }`}
          >
            Places Visited
          </button>
        </div>

        {activeTab === "trips" && <TripsTab profileUserId={id!} />}
        {activeTab === "places" && <p className="text-muted-foreground text-sm">Coming soon.</p>}
      </div>

      </div>
    </div>
  )
}

export default ProfilePage