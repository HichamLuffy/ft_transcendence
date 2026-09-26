import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Link } from 'react-router'

import CreateTripForm from '@/components/trips/CreateTripForm'

function CreateMenu() {
  const [open, setOpen] = useState(false)
  const [createTripOpen, setCreateTripOpen] = useState(false)

  return (
    <>
      <div className="relative">
        {/* Trigger */}
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="
            flex h-12 w-12 items-center justify-center
            rounded-2xl
            bg-muted/80
            text-foreground
            transition-all
            hover:bg-muted
            hover:scale-105
          "
        >
          <Plus
            className={`h-6 w-6 transition-transform ${
              open ? 'rotate-45' : ''
            }`}
          />
        </button>

        {/* Menu */}
        {open && (
          <div
            className="
              absolute right-0 top-14 z-50
              w-52
              overflow-hidden
              rounded-xl
              border border-border
              bg-background
              p-1
              shadow-lg
            "
          >
            <button
              onClick={() => {
                setOpen(false)
                setCreateTripOpen(true)
              }}
              className="
                block w-full rounded-lg px-3 py-3
                text-left text-sm
                transition-colors
                hover:bg-muted
              "
            >
              Start a new trip
            </button>

            <Link
              to="/conversations/new"
              onClick={() => setOpen(false)}
              className="
                block rounded-lg px-3 py-3
                text-sm
                transition-colors
                hover:bg-muted
              "
            >
              Start a new conversation
            </Link>
          </div>
        )}
        
      </div>

      <a href={"/api/docs"} target='_blank' className='font-mono underline '>Swagger UI</a>

      {/* Create Trip Modal */}
      <CreateTripForm
        open={createTripOpen}
        onClose={() => setCreateTripOpen(false)}
      />
    </>
  )
}

export default CreateMenu