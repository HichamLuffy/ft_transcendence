import {Filter, Send } from "lucide-react"
import { useState, useEffect, useRef} from "react"
import type { FormEvent, UIEvent } from "react"
import type { ConversationInfo } from "@/components/Conversation"
import Message, {type ChatMessage} from "@/components/messge"
import { customFetch } from "@/lib/utils"
import Button from "./common/Button"
import { useAuth } from "@/providers/AuthProvider"
import { useNavigate, useParams } from "react-router"





function ChatArea({update_conversations, conversation_id }: { update_conversations: (conversation_id:string, content:string ) => void ,  conversation_id: string }) {

    // check if this is draft Conversation
    // console.log(conversation_id)
    const  user_id: string = useAuth().user?.user_id || ""
    
    const [conv, setConv] = useState<ConversationInfo>()
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [draft, setDraft] = useState("")
    const draftInputRef = useRef<HTMLTextAreaElement>(null)
    const navigate = useNavigate()
    const [index, setIndex] = useState(1);
    const [loading, setLoading] = useState(false)
    

    const [convFound, setConvFound] = useState<boolean>(false);



    async function load_messages(page: number){
        if (loading) return

        setLoading(true)
        try {
            const msgData = await customFetch(`/chat/messages?conversation_id=${conversation_id}&index=${page}`)
            const loadedMessages = [...msgData.data]

            setMessages((currentMessages) => page === 1
                ? loadedMessages
                : [...loadedMessages, ...currentMessages]
            )
            setIndex(page)
        } finally {
            setLoading(false)
        }
    }

    async function fetchMessages() {
            try
            {
                
                const convData = await customFetch(`chat/conversation?id=${conversation_id}`)
                setConv(convData.data)
                await load_messages(1)
                const status_patch = await customFetch(`chat/conversation/last_read_at?conversation_id=${conversation_id}`, {method:'PATCH'})
                setConvFound(true)
            }
            catch{
            }
        }

    useEffect(()=> {
        setMessages([])
        setIndex(1)
        fetchMessages()
    }, [conversation_id])


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return
        let tmp_id = crypto.randomUUID();
  
        const newMsg : ChatMessage = {id:tmp_id, content: text, sender_id: user_id, created_at:"now", status:"sending" }
        setMessages((currentMessages) => [...currentMessages, newMsg])
        setDraft("")
        if (draftInputRef.current) {
            draftInputRef.current.style.height = "auto"
        }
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
                        conversation_id:conversation_id,
                    })
                })

                tmp_id = res.data.id
            // }
            update_conversations(conversation_id, newMsg.content)
            setMessages((messages) => messages.map((msg) => msg.id == newMsg.id ? {...msg, id: tmp_id} : msg ))
        }
        catch
        {

        }

    }


    function handleScroll(event: UIEvent<HTMLDivElement>) {
        const container = event.currentTarget
        if (container.scrollTop === 0 && !loading) {
            console.log("User reached the top")

            load_messages(index + 1)
        }
    }

    let message_sender_id: string = ""

    return (
        <section className="flex h-screen flex-col min-h-0 w-full bg-]">
            {convFound ? (
                <> 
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

                    <div className="flex flex-1 flex-col gap- px-4 py-6 overflow-y-scroll"
                        onScroll={handleScroll}>
                        {messages.length === 0 ? (
                            <p className="m-auto text-sm text-muted-foreground">
                                Start the conversation
                            </p>
                        ) : (

                                messages.map((message) => {
                                    const member =  conv?.members.find((m) => m.id === message.sender_id);
                                    let isHead = false;
                                    if (message_sender_id !== member?.id)
                                    {
                                        message_sender_id = member?.id || '';
                                        isHead = true;
                                    }

                                    message.sender_id = member?.id || ''
                                    message.full_name = member?.full_name || "unknown";
                                    message.img = member?.img || "/default.png";
                                    
                                    return <Message key={message.id} message={message} isHead={isHead} />
                                })
                        )}
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex max-md:mb-14 gap-2 border-t border-blue-100 bg-white p-4"
                    >
                        <textarea
                            onKeyDown={(e)=> {if (e.key === "Enter" && !e.shiftKey) {e.preventDefault(); e.currentTarget.form?.requestSubmit(); e.currentTarget.rows=1}}}
                            ref={draftInputRef}
                            value={draft}
                            onChange={(event) => {
                                const input = event.target
                                setDraft(input.value)
                                input.style.height = "auto"
                                input.style.height = `${Math.min(input.scrollHeight, 128)}px`
                            }}
                            placeholder="Write a message..."
                            aria-label="Message"
                            maxLength={1024}
                            rows={1}
                            className="max-h-32 min-h-10 flex-1 resize-none overflow-y-auto rounded-2xl border border-border px-4 py-2 text-sm outline-none"
                        />
                        <button
                            type="submit"
                            aria-label="Send message"
                            className="grid size-10   place-items-center rounded-full bg-[var(--accent)] transition-opacity hover:opacity-90 disabled:opacity-50"
                            disabled={!draft.trim()}
                        >
                            <Send size={16} />
                        </button>
                    </form> 
                </>) 
                :
                <>
                    <h1 className="m-auto" >Conversation Not Found</h1>

                </> 
            }
        </section>
    )
}

export default ChatArea