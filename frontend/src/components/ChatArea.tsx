import { Currency, Send } from "lucide-react"
import { useState, useEffect } from "react"
import type { FormEvent } from "react"
import type { ConversationInfo } from "@/components/Conversation"
import Message, {type ChatMessage} from "@/components/messge"
import { useParams, useNavigate } from "react-router"
import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"
import Button from "./common/Button"
import { useAuth } from "@/providers/AuthProvider"





function ChatArea({ conv_id }: { conv_id: string }) {

    // check if this is draft Conversation
    const  user_id  = useAuth().user?.user_id
    const [conv, setConv] = useState<ConversationInfo>()
    const [messages, setMessages] = useState<ChatMessage[]>([])

    // console.log(conv_id)

     async function fetchMessages() {
            try
            {
                const path = "/chat/messages?conversation_id=" + conv_id;
                const convData = await customFetch(`chat/conversation?id=${conv_id}`)
                const msgData = await customFetch(path);
                const status_patch = await customFetch(`chat/messages/state?conversation_id=${conv_id}&state=read`, {method:'PATCH'})
                setMessages(msgData.data);
                setConv(convData.data)
                // console.log("msg Data >>>>",  msgData.data);
                // console.log("conv Data >>>>",  convData.data);
            }
            catch{

            }
        }

    useEffect(()=> {
         
        fetchMessages()
    }, [])

    const [draft, setDraft] = useState("")

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return
        const newMsg : ChatMessage = {id:crypto.randomUUID(), content: text, sender_id: user_id, created_at:"now", status:"sending" }
        setMessages((currentMessages) => [...currentMessages, newMsg])
        setDraft("")
        try
        {
            // need more improvement in UX
            const res = await customFetch("/chat/message", {
                method:"POST",
                headers:{
                    'Content-Type':"application/json",
                },
                body: JSON.stringify({
                    content:text,
                    conversation_id:conv_id,
                })
            })

            setMessages(function(messages){
                const newMessages = messages.map(
                    function(msg){
                        if (msg.id == newMsg.id)
                            msg.status = "sending"
                        return msg
                })
               return newMessages
            })
        }
        catch
        {

        }

    }

    return (
        <section className="flex h-screen min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-blue-50">
            <Button onClick={fetchMessages}>Load</Button>
            <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-4 py-3">
                <img
                    src={conv ? conv.image : "test"}
                    alt=""
                    className="size-10 rounded-full object-cover"
                />
                <div className="min-w-0">
                    <h1 className="truncate font-semibold text-foreground">
                        {conv ? conv.name : "none"}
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