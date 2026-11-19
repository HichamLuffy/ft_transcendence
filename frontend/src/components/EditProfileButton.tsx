import { customFetch } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider"
import { useToast } from "@/providers/ToastProvider"
import { Settings, Upload, Trash2, Lock } from "lucide-react"
import { useState, useEffect } from "react"
import Button from "./common/Button"
import Modal from "./common/Modal"

import { Switch } from "./common/Switch"
import type { UserProfile } from "@/lib/dtos"
import PublicApi from "@/components/PublicApi"

const countries: string[] = [
    "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
    "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Denmark",
    "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia",
    "Italy", "Japan", "Mexico", "Morocco", "Netherlands", "Other"
]




const ALLOWED_TYPES = ['image/png', 'image/jpeg'];
const MAX_SIZE = 3 * 1024 * 1024; // 3MB


export function EditProfileButton({ profile, onChange }: { profile: UserProfile, onChange: (p: UserProfile) => void }) {
    const [open, setOpen] = useState(false)
    const { user, reload } = useAuth()
    const { showToast } = useToast()
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [passwordFieldType, setPasswordFieldType] = useState<"password" | "text">("password")
    const [passwords, setPasswords] = useState<{ p: string, np: string, cnp: string }>({ p: "", cnp: "", np: "" })


    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]

        if (!file) return;

        if(!ALLOWED_TYPES.includes(file.type)) {
            showToast('Only PNG or JPG images are allowed', "error");
            e.target.value = '';
            return;
        }

        if (file.size > MAX_SIZE) {
            showToast('Image must be 3MB or smaller', "error");
            e.target.value = '';
            return;
        }

        setImagePreview(URL.createObjectURL(file));
    }

    useEffect(() => {
        return () => {
            if (imagePreview)
                URL.revokeObjectURL(imagePreview)
        }
    }, [imagePreview])


    async function handleImageDelete() {
        try {
            const res = await customFetch("/users/me/avatar", {
                method: 'DELETE'
            })
            showToast(res.message || "Image deleted", "success")
            onChange(res.data)
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Error deleting image")
        }
    }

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

            showToast(res.message, "success")

            reload()
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not update profile")
        }
        finally {
            setOpen(false)
        }
    }

    async function toggleOtpStatus() {
        try {
            const res = await customFetch("/users/me/otp",
                { method: 'PATCH', body: JSON.stringify({ otp: !user?.otp_enabled }), headers: { 'Content-Type': "application/json" } })

            if (!res.success) {
                throw new Error(res.message)
            }
            reload()
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Could not update otp status")
        }
    }


    async function handleChangePassword() {
        try {
            if (passwords.np.length < 6 || passwords.np.length > 72)
                throw new Error("new password must be between 6 and 72 characters long")

            if (passwords.np != passwords.cnp)
                throw new Error("password doesn't match confirmation")

            if (!Object.values(passwords).every((p) => p.length > 0))
                throw new Error("All fields are required")

            const res = await customFetch("/users/me/password", {
                method: 'PATCH',
                body: JSON.stringify({
                    old_password: passwords.p,
                    new_password: passwords.np
                }),
                headers: {
                    "Content-Type": "application/json"
                }
            })
            showToast(res.message, "success")
            setPasswords({ p: "", np: "", cnp: "" })
            setOpen(false)
        } catch (error) {
            showToast(error instanceof Error ? error.message : "failed to change password", "error")
        }
        // finally{

        // }
    }

    return (
        <>
            <Button onClick={() => setOpen(true)} className='border flex items-center gap-2 rounded-full' variant='secondary'>
                <Settings size={16} />
                <span>Edit profile</span>
            </Button>
            <Modal open={open} onClose={() => setOpen(false)} title='Edit profile'>

                <div className='space-y-4'>
                    <div className="border-b-4 pb-2">
                        <h2 className='font-bold text-secondary-foreground text-lg uppercase'>Basic informations</h2>
                        <form className='p-2 space-y-2 border-' onSubmit={handleSubmit}>
                            <div className='flex gap-2'>
                                <div className='w-22 h-22 overflow-hidden rounded'>
                                    <img src={imagePreview || profile.image_url || "/default.png"} alt="" className='w-full h-full object-cover' referrerPolicy="no-referrer" />
                                </div>
                                <div className='flex flex-col justify-center gap-2'>
                                    <label htmlFor="upload-image" className='block bg-primary cursor-pointer text-primary-foreground text-center rounded-sm p-1 text-sm font-bold'><Upload /></label>
                                    <button onClick={async () => await handleImageDelete()} type='button' disabled={profile.image_url == null}
                                        className=' text-destructive/80 p-1 bg-muted/10 border rounded-sm disabled:cursor-not-allowed text-sm font-bold'><Trash2 /></button>
                                </div>
                                <p className='text-xs text-secondary-foreground'>PNG or JPG (max size: 3MB)</p>
                                <input onChange={handleImageChange} type="file" hidden id='upload-image' accept="image/png, image/jpeg, .png, .jpg, .jpeg" name='image' />
                            </div>

                            <div className='flex w-full gap-4'>
                                <div className='flex-1 flex flex-col'>
                                    <label htmlFor="full-name" className='block text-sm text-muted-foreground'>
                                        Full name
                                    </label>
                                    <input
                                        type="text"
                                        defaultValue={profile.full_name}
                                        className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                        id='full-name'
                                        name='full_name'
                                        required
                                        maxLength={32}
                                        minLength={2}
                                    />
                                </div>

                                <div className='flex-1 flex flex-col'>
                                    <label htmlFor="country" className='block text-sm text-muted-foreground'>
                                        Select country
                                    </label>
                                    <select
                                        defaultValue={profile.country ?? ""}
                                        name="country"
                                        id="country"
                                        className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                    >
                                        <option value="">Select country</option>
                                        {countries.map((c) => (
                                            <option value={c} key={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className='flex-1 flex flex-col'>
                                <label htmlFor="about" className='block text-sm text-muted-foreground'>
                                    About
                                </label>
                                <input
                                    required
                                    type="text"
                                    defaultValue={profile.bio || ""}
                                    className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                    id='about'
                                    name='bio'
                                    maxLength={120}
                                />
                            </div>

                            <div className='flex-1 flex flex-col'>
                                <label htmlFor="email" className=' text-sm text-muted-foreground flex items-center gap-1'>
                                    <span className='block'>Email</span><Lock className='' size={12} />
                                </label>
                                <input
                                    type="email"
                                    defaultValue={user?.email}
                                    className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light cursor-not-allowed opacity-60'
                                    id='email'
                                    name='email'
                                    disabled
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button className='' type='submit' >Save changes</Button>
                            </div>
                        </form>
                    </div>

                    {/* <div className='w-fll h-1 bg-muted/80 my-2'></div> */}

                    <div className="border-b-4 pb-2" >
                        <h2 className='font-bold text-secondary-foreground text-lg flex justify-between uppercase'> Change password</h2>

                        <div hidden={!user?.is_google_user} className="text-amber-900 bg-amber-900/5 p-2 rounded-xs text-sm font-light">
                            This account uses Google for authentication, so its password cannot be changed.
                        </div>

                        <div className="p-2  space-y-2" hidden={user?.is_google_user}>
                            <div className='flex-1 flex flex-col'>
                                <label htmlFor="old-password" className='block text-sm text-muted-foreground'>
                                    Current password
                                </label>
                                <input
                                    type={passwordFieldType}
                                    className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                    id='old-password'
                                    name='old-password'
                                    required
                                    value={passwords.p}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, p: e.target.value }))}
                                    maxLength={72}
                                    placeholder="••••••••"
                                />
                            </div>
                            <div className='flex-1 flex flex-col'>
                                <label htmlFor="password" className='block text-sm text-muted-foreground'>
                                    New password
                                </label>
                                <input
                                    type={passwordFieldType}
                                    className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                    id='password'
                                    name='password'
                                    required
                                    value={passwords.np}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, np: e.target.value }))}
                                    maxLength={72}
                                    placeholder="••••••••"
                                />
                            </div>
                            <div className='flex-1 flex flex-col'>
                                <label htmlFor="confirm-password" className='block text-sm text-muted-foreground'>
                                    Confirm new password
                                </label>
                                <input
                                    type={passwordFieldType}
                                    className='w-full p-1 rounded-sm bg-secondary/25 block focus:outline h-10 border border-secondary/30 font-light'
                                    id='confirm-password'
                                    name='confirm-password'
                                    value={passwords.cnp}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, cnp: e.target.value }))}
                                    required
                                    maxLength={72}
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="flex justify-between">
                                <div className="flex items-center gap-1">
                                    <input type="checkbox" id="show-password-toggle" className="h-4 w-4" checked={passwordFieldType === "text"}
                                        onChange={(e) => setPasswordFieldType(e.target.checked ? "text" : "password")} />
                                    <label htmlFor="show-password-toggle" className="text-sm">Show passwords</label>
                                </div>
                                <div>
                                    <Button onClick={handleChangePassword}>Change password</Button>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="border-b-4 pb-2" hidden={user?.is_google_user}>
                        <h2 className='font-bold text-secondary-foreground text-lg flex justify-between uppercase'>2 Steps verification</h2>
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">

                                <p className="text-sm text-slate-500">
                                    On every login verify your identity using your email.
                                </p>
                            </div>
                            <Switch
                                checked={user?.otp_enabled || false}
                                onChange={toggleOtpStatus}
                            />
                        </div>
                    </div>

                    <PublicApi />

                </div>
            </Modal>
        </>
    )
}