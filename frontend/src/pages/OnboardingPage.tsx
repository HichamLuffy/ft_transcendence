import Button from '@/components/common/Button'
import { useAuth } from '@/providers/AuthProvider'
import { useToast } from '@/providers/ToastProvider'
import { ArrowRight, Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'

const countries: string[] = [
    "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
    "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Denmark",
    "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia",
    "Italy", "Japan", "Mexico", "Morocco", "Netherlands", "Other"
]

interface ProfileStepProps {
    onNext: () => void
}

function ProfileStep({ onNext }: ProfileStepProps) {
    const { user } = useAuth()
    const [preview, setPreview] = useState<string | null>(user?.image_url || null)
    const { showToast } = useToast()
    const [loading, setLoading] = useState(false)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setPreview(URL.createObjectURL(file))
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const form_data = new FormData(e.currentTarget)
        if (form_data.get('country') === "none") form_data.delete("country")
        console.log(Object.fromEntries(form_data));


        try {
            const res = await fetch("/api/users/me",
                { method: 'PATCH', credentials: "include", body: form_data })



            const json = await res.json()

            if (!json.success) {
                throw new Error(json.message || "Could not update profile")
            }

            showToast(json.message, "success")

            onNext()
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not update data", "error")
        }
        finally {
            setLoading(false)
        }

    }

    return (
        <form className='flex flex-col items-center gap-6 w-full' onSubmit={handleSubmit}>
            <div className='flex flex-col items-center gap-2'>
                <div className="block rounded-full overflow-hidden border-3 
                border-dashed border-primary/90 w-20 h-20 relative shadow">
                    {preview ? (
                        <img src={preview} alt="Selected profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted/30" />
                    )}
                </div>
                <input
                    id="image-upload"
                    type="file"
                    name="image"
                    hidden
                    accept="image/*"
                    onChange={handleFileChange}
                />
                <label
                    htmlFor="image-upload"
                    className='bg-accent px-2 py-1 cursor-pointer outline text-xs rounded-full shadow-sm'
                >
                    upload new <Plus size={14} className='inline' />
                </label>
            </div>

            <div className='flex items-center gap-6 w-full'>
                <div className='flex flex-col flex-1'>
                    <label htmlFor="full_name"
                        className='text-xs text-secondary-foreground'>Full name</label>
                    <input
                        id="full_name"
                        type="text"
                        name='full_name'
                        defaultValue={user?.full_name}
                        placeholder='Ayoub Alahyane'
                        className='border rounded py-2 px-3 text-sm shadow-xs bg-white'
                    />
                </div>
                <div className='flex flex-col flex-1'>
                    <label htmlFor="country" className='text-xs text-secondary-foreground'>Select country</label>
                    <select defaultValue={user?.country || "none"} name="country" id="country"
                        className='text border py-2 px-3 rounded shadow-xs bg-white'>
                        <option value="none">No selection</option>
                        {countries.map((c) => (
                            <option value={c} key={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className='flex flex-col w-full'>
                <label htmlFor="bio" className='text-sm text-secondary-foreground'>Say something about you</label>
                <textarea
                    maxLength={1000}
                    rows={6}
                    id="bio"
                    
                    name='bio'
                    placeholder='Start typing...'
                    className='border rounded py-2 px-3 shadow-xs text w-full bg-white'
                />
            </div>

            <div className='flex items-center justify-between w-full'>
                {
                    loading ? (
                        <div className=' w-full flex items-center justify-center'>
                            <Loader2 className='text-center animate-spin ' />
                        </div>
                    ) : (
                        <>
                            <Button variant={"ghost"} type="button" onClick={onNext}>
                                Skip
                            </Button>
                            <Button type='submit'>
                                <ArrowRight size={16} />
                            </Button>
                        </>
                    )
                }

            </div>
        </form>
    )
}

function LaterStep() {
    return <Navigate to={"/home"} />
}

const TOTAL_STEPS = 2

function OnboardingPage() {
    const [step, setStep] = useState(1)

    return (
        <main className='h-screen flex items-center justify-center p-1 relative overflow-hidden'>
            {/* <div
                className="absolute inset-0 opacity-[0.01] pointer-events-none"
                style={{
                    backgroundImage: 'url(/airplane-.svg)',
                    backgroundRepeat: 'repeat',
                    backgroundSize: '20px 20px',
                }}
            /> */}
            {/* <img src='/plane-arrow.png' className='absolute w-2/3 -z-10 pointer-events-none bottom-0 ' /> */}

            <section className='md:w-1/2 flex flex-col w-full 
             gap-4 p-4    md:p-16 pb-6 z-10   
            max-w-xl'>
                <div className='text-center'>
                    <h1 className='text-xl font-bold'>Welcome to Waypoint</h1>
                    <p className='text-secondary-foreground text-sm'>Let's set your profile</p>
                </div>

                {step === 1 ? (
                    <ProfileStep onNext={() => setStep(2)} />
                ) : (
                    <LaterStep />
                )}

                <div className='text-secondary-foreground text-center text-xs mt-10'>
                    Step {step} / {TOTAL_STEPS}
                </div>
            </section>
        </main>
    )
}

export default OnboardingPage