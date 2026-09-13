import { ArrowLeft, Send } from "lucide-react"
import { useState } from "react"
import type { FormEvent } from "react"
import type { ConversationData } from "@/components/Conversation"

type ChatMessage = {
    id: string
    text: string
    sender: "me" | "them"
    time: string
}

type ChatAreaProps = {
    conversation: ConversationData
    onBack?: () => void
}

const initialMessages: Record<string, ChatMessage[]> = {
    "1": [
        { id: "1", text: "Hey! Are we still meeting tomorrow?", sender: "them", time: "10:24" },
        { id: "2", text: "Yes, that works perfectly.", sender: "me", time: "10:26" },
        { id: "3", text: "Great, see you then!", sender: "them", time: "10:27" },
    ],
    "2": [
        { id: "4", text: "Thanks!", sender: "them", time: "Yesterday" },
    ],
}

function ChatArea({ conversation, onBack }: ChatAreaProps) {
    const [messages, setMessages] = useState<ChatMessage[]>(
        () => initialMessages[conversation.id] ?? [],
    )
    const [draft, setDraft] = useState("")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()

        if (!text) return

        setMessages((currentMessages) => [
            ...currentMessages,
            {
                id: crypto.randomUUID(),
                text,
                sender: "me",
                time: "Now",
            },
        ])
        setDraft("")
    }

    return (
        <section className="flex h-screen min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-blue-50">
            <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-4 py-3">
                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        aria-label="Back to conversations"
                        className="rounded-md p-2 hover:bg-blue-50 md:hidden"
                    >
                        <ArrowLeft size={18} />
                    </button>
                )}

                <img
                    src={conversation.image}
                    alt=""
                    className="size-10 rounded-full object-cover"
                />
                <div className="min-w-0">
                    <h1 className="truncate font-semibold text-foreground">
                        {conversation.title}
                    </h1>
                    <p className="text-xs text-muted-foreground">Conversation</p>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-6">
                {messages.length === 0 ? (
                    <p className="m-auto text-sm text-muted-foreground">
                        Start the conversation
                    </p>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.sender === "me" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${message.sender === "me"
                                    ? "rounded-br-sm bg-primary text-primary-foreground"
                                    : "rounded-bl-sm bg-white text-foreground"
                                    }`}
                            >
                                <p>{message.text}</p>
                                <p className="mt-1 text-right text-[10px] opacity-70">
                                    {message.time}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <form
                onSubmit={handleSubmit}
                className="flex gap-2 border-t border-blue-100 bg-white p-4"
            >
                <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write a message..."
                    aria-label="Message"
                    className="min-w-0 flex-1 rounded-full border border-border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                    type="submit"
                    aria-label="Send message"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                    disabled={!draft.trim()}
                >
                    <Send size={16} />
                </button>
            </form>
        </section>
    )
}

export default ChatArea