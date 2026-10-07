// import Button from '@/components/common/Button'

import { customFetch } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useParams } from "react-router";

export type ConversationData = {
  id: string;
  name: string;
  image: string;
  lastMessage: string;
  unreadCount: number;
  
};

export type ConversationInfo = {
    id:string,
    name:string,
    image:string,
    lastMessage:string
    unreadCount:number
    members:string[]
}


function Conversation({onSelect, conversation_id}: {onSelect:(id: string) => void, conversation_id:string})
{
    const {id} = useParams()

    const [info, setInfo] = useState<ConversationInfo>()
    useEffect(()=>{

        async function fetch_conversation(){
            const res = await customFetch(`/chat/conversation?id=${conversation_id}`)
            setInfo(res.data)
        }
        fetch_conversation()
    }, [])

    return (
        <button type="button" 
            onClick={() => onSelect(conversation_id) }  
            className={`flex  w-full items-center gap-6  px-4 py-4 text-left rounded-l-2xl  ${id == conversation_id ? 'bg-blue-300': 'bg-blue-100'} hover:bg-muted-foreground`}
        >
            <img referrerPolicy="no-referrer" src={info && info.image || "/default.png"} className="size-12 rounded-full object-cover"></img>
            <div>
            <h1>{info && info.name} </h1>
            <p>{info && info.lastMessage === "" ? "..." : info?.lastMessage} </p>
            </div>
            <span className="ml-auto">{info && (info.unreadCount == 0 ? "" : (info.unreadCount > 9 ? "+9" : info.unreadCount)) }</span>
        </button>
    )

}


export default Conversation;
