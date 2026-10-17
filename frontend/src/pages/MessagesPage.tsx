
import Conversation, { type ConversationInfo } from "@/components/Conversation"
import ChatArea from "@/components/ChatArea"
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { customFetch } from "@/lib/utils";
import {useToast } from "@/providers/ToastProvider";




function ConversationPage(){

    const navigate = useNavigate()
    const { id } = useParams()
    const { showToast }  = useToast()
    const [conversations, setConversations] = useState<ConversationInfo[]>([]);
    const [selected_conversation, setSelectedConversation] = useState<ConversationInfo | null>(null)

    const sort_conversations = () => {
        setConversations(convs => [...convs].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime() ))
    }


    const reset_unread_count = ( conversation_id: string) => {
        setConversations((conversations) => conversations.map( conv => (conv.id === conversation_id) ? {...conv, unreadCount: 0} : conv))
    }

    const fetch_conversations = async () => {
        try{
            
            const res = await customFetch("/chat/conversations");
            setConversations(res.data);
            sort_conversations();
            showToast("Conversation Loaded", "success")
        }
        catch{
            showToast("failed to fetch conversations", "error")
        }
    }

    useEffect(() => {
        fetch_conversations()
    }, [])

    const handle_select = (id: string) => {

        setSelectedConversation(conversations.find((conv) => conv.id === id) || null)
        reset_unread_count(id);
        navigate(`/messages/${id}`);
    }

    const update_conversations = (conversation_id: string, content: string) => {

        setConversations((conn) => conn.map((c) => c.id === conversation_id ? {...c, lastMessage:content, updated_at: new Date().toISOString()} : c))
        sort_conversations();
        
    }


    return (
        <main className={`flex h-screen w-full`}>

            <section className={`w-full md:w-90 md:border-r-2 ${id ? "hidden md:flex md:flex-col" : "flex flex-col"}`} >
            
                {conversations.length > 0 ? conversations.map(conv => <Conversation key={conv.id} onSelect={handle_select} conversation={conv} /> ) : <p className="m-auto">Found No Conversation</p>}
            </section>
            <section className={`flex flex-1  ${id ? "" : "hidden md:flex"} `}>
                {id ? <ChatArea update_conversations={update_conversations} conversation_id={id}/> : <p className="m-auto">select a conversation</p>}
            </section>
        </main>
    )


}

export default ConversationPage;