import { useEffect, useState } from "react"
import Modal from "@/components/common/Modal"
import Button from "@/components/common/Button"
import { LIMITS } from "@/lib/tripRules"

interface RequestJoinModalProps {
    open: boolean
    onClose: () => void
    tripName: string
    submitting: boolean
    onSubmit: (message: string | null) => void
}

function RequestJoinModal({ open, onClose, tripName, submitting, onSubmit }: RequestJoinModalProps) {
    const [message, setMessage] = useState("")

    useEffect(() => {
        if (!open) setMessage("")
    }, [open])

    return (
        <Modal open={open} onClose={onClose} title={`Join ${tripName}`}>
            <div className="space-y-4">
                <div className="space-y-1.5">
                    <label htmlFor="join-message" className="text-sm font-medium">
                        Message to the organizers (optional)
                    </label>
                    <textarea
                        id="join-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={LIMITS.MESSAGE_MAX}
                        rows={3}
                        placeholder="Tell them why you'd like to join"
                        className="w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none focus:border-primary"
                    />
                    <p className="text-right text-xs text-muted-foreground">
                        {message.length}/{LIMITS.MESSAGE_MAX}
                    </p>
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="secondary" shape="pill" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        shape="pill"
                        onClick={() => onSubmit(message.trim() || null)}
                        disabled={submitting}
                    >
                        {submitting ? "Sending..." : "Send request"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default RequestJoinModal