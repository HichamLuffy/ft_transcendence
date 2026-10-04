// import Button from '@/components/common/Button'

import { customFetch } from "@/lib/utils";
import { useEffect, useState } from "react";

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

type Conv_params = {
    onSelect: (id: string) => void;
    id: string;
}

function Conversation({onSelect, id}: Conv_params)
{

    const [info, setInfo] = useState<ConversationInfo>()
    useEffect(()=>{

        async function fetch_conversation(){
            const res = await customFetch(`/chat/conversation?id=${id}`)
            setInfo(res.data)
        }
        fetch_conversation()
    }, [])

    return (
        <button type="button" onClick={() => onSelect(id)}  className="flex  w-full items-center gap-3  px-4 py-3 text-left">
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
