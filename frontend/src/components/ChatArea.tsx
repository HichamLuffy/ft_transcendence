import {Send } from "lucide-react"
import { useState, useEffect} from "react"
import type { FormEvent } from "react"
import type { ConversationInfo } from "@/components/Conversation"
import Message, {type ChatMessage} from "@/components/messge"
import { customFetch } from "@/lib/utils"
import Button from "./common/Button"
import { useAuth } from "@/providers/AuthProvider"
import { useNavigate } from "react-router"





function ChatArea({update_conversations, conv_id }: { update_conversations: (conversation_id:string, content:string ) => void ,  conv_id: string }) {

    // check if this is draft Conversation
    const  user_id: string = useAuth().user?.user_id || ""
    
    const [conv, setConv] = useState<ConversationInfo>()
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [draft, setDraft] = useState("")
    const navigate = useNavigate()

    

     async function fetchMessages() {
            try
            {
                const path = "/chat/messages?conversation_id=" + conv_id;
                const convData = await customFetch(`chat/conversation?id=${conv_id}`)
                const msgData = await customFetch(path);
                const status_patch = await customFetch(`chat/conversation/last_read_at?conversation_id=${conv_id}`, {method:'PATCH'})
                setMessages(msgData.data);
                setConv(convData.data)

            }
            catch{

            }
        }

    useEffect(()=> {
        fetchMessages()
    }, [conv_id])


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return
        let tmp_id = crypto.randomUUID();
        const newMsg : ChatMessage = {id:tmp_id, content: text, sender_id: user_id, created_at:"now", status:"sending" }
        setMessages((currentMessages) => [...currentMessages, newMsg])
        setDraft("")
        try
        {
            // need more improvement in UX
            // try{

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

                tmp_id = res.data.id
            // }
            update_conversations(conv_id, newMsg.content)
            setMessages((messages) => messages.map((msg) => msg.id == newMsg.id ? {...msg, id: tmp_id} : msg ))
        }
        catch
        {

        }

    }

    return (
        <section className="flex h-screen flex-col min-h-0 w-full  bg-red-50">
            
            <header className="flex items-center gap-3 border-b border-blue-100 bg-white px-4 py-3 ">
                <button className={`md:hidden border-2 rounded-4xl p-1.5 hover:text-muted-foreground`} onClick={() => navigate('/messages')}>
                    back
                </button>
                <img
                    referrerPolicy="no-referrer"
                    src={conv && conv?.image || "/default.png"}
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

            <div className="flex flex-1 flex-col gap-3 px-4 py-6 overflow-y-scroll">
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
                className="flex max-md:mb-14 gap-2 border-t border-blue-100 bg-white p-4"
            >
                <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write a message..."
                    aria-label="Message"
                    className="flex-1 rounded-full border border-border px-4 py-2 text-sm outline-none "
                />
                <button
                    type="submit"
                    aria-label="Send message"
                    className="grid size-10  place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                    disabled={!draft.trim()}
                >
                    <Send size={16} />
                </button>
            </form>
        </section>
    )
}

export default ChatArea