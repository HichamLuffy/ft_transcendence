import { Send } from "lucide-react"
import { useState, useEffect } from "react"
import type { FormEvent } from "react"
import type { ConversationData } from "@/components/Conversation"
import Message, {type ChatMessage} from "@/components/messge"
import { useParams, useNavigate } from "react-router"
import { useToast } from "@/providers/ToastProvider"


const initialMessages: Record<string, ChatMessage[]> = {
    "1": [
        { id: "1", text: "Hey! Are we still meeting tomorrow?", sender: "them", time: "10:24", status: "received" },
        { id: "2", text: "Yes, that works perfectly.", sender: "me", time: "10:26", status: "read" },
        { id: "3", text: "Great, see you then!", sender: "them", time: "10:27", status: "received" },
    ],
    "2": [
        { id: "4", text: "Thanks!", sender: "them", time: "Yesterday", status: "received" },
    ],
}



function ChatArea({ conversation }: { conversation: ConversationData }) {

    // check if this is draft Conversation
    const { user_id } = useParams()

    // // get the other user by username
    // const user = initUsers.users.find((u) => u.username === username)
    
    // // does the other user exist
    // if (user === undefined)
    // {
    //     // navigate("/messages");
        
    // }
    console.log(">>>>>>>", user_id)


    // 


    const [messages, setMessages] = useState<ChatMessage[]>([])
    useEffect(()=> {
        setMessages(initialMessages[conversation.id] ?? [])
    }, [conversation])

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
                status: "sending",
            },
        ])
        setDraft("")
    }

    return (
        <section className="flex h-screen min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-blue-50">
            <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-4 py-3">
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
                        <Message key={message.id} message={message} />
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