import { useState } from 'react'
import Button from './common/Button'
import { MapPin, Menu, X } from 'lucide-react'

function MobileSideBar() {
    const [open, setOpen] = useState(false)

    return (
        <>
            <header className="w-full h-14 px-4 sticky top-0 z-30 bg-white border-b flex items-center justify-between shrink-0">
                <Button
                    variant="ghost"
                    // size="icon"
                    onClick={() => setOpen(true)}
                    aria-label="Open Menu"
                >
                    <Menu size={24} />
                </Button>

                {/* Logo / Title */}
                <div className="font-semibold text-base">
                    Waypoint
                </div>

                {/* Empty element to balance the flex layout so the logo stays centered */}
                <div className="w-9" />
            </header>
            <div
                onClick={() => setOpen(false)}
                className={`fixed inset-0 bg-black/10 z-40 transition-opacity duration-300 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                    }`}
            /> 
             <aside
                className={`fixed top-0 left-0 min-h-screen border-r-2 bg-background
                     backdrop-blur w-3/4 pt-12 rounded-r-2xl  p-1 z-50 transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <Button
                    variant={"ghost"}
                    onClick={() => setOpen(false)}
                    className='absolute top-2 right-2 p-2'
                >
                    <X />
                </Button>

                <div className='text-primary font-bold text-3xl p-2 text-center'>
                    Waypoint
                </div>
                <div className='mt-10'>
                    <label htmlFor="online-friends" className='text-muted-foreground'>Online friends</label>
                    <div className='flex flex-wrap gap-2 mt-2'>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                            <div key={idx} className='bg-accent w-10 h-10 flex items-center justify-center rounded-full'>
                                <div>F</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className='p-1 bg-secondary mt-4'>
                    links by hicham mobile

                </div>

                <div className='mt-4'>
                    <label className='text-muted-foreground'>Shortcuts</label>
                    <div className='mt-2'>
                        <div className='flex items-center gap-2 text-primary p-2 bg-secondary/50 border rounded-sm'>
                            <MapPin /> <h5>My trips</h5>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    )
}

export default MobileSideBar