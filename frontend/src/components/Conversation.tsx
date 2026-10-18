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
    updated_at:string
    unreadCount:number
    members:[{id:string, full_name: string, img:string}]
}


function Conversation({onSelect, conversation}: {onSelect:(id: string) => void, conversation:ConversationInfo})
{
    const {id} = useParams()


    return (
        <button type="button" 
            onClick={() => onSelect(conversation.id) }  
            className={`flex -b w-full items-center gap-6  px-4 py-4 text-left ${id === conversation.id && 'bg-[var(--accent-light)]'} hover:bg-[var(--tint)]`}
        >
            <img referrerPolicy="no-referrer" src={conversation && conversation.image || "/default.png"} className="size-12 rounded-full object-cover"></img>
            <div>
                <h1>{conversation && conversation.name} </h1>
                <p>{conversation && conversation.lastMessage === "" ? "..." : (conversation?.lastMessage.slice(0, 16) + (conversation.lastMessage.length > 15 ? " ..." : ""))} </p>
            </div>
            <span className={`ml-auto flex items-center justify-center rounded-full size-8 ${conversation.unreadCount && 'bg-[var(--accent)] text-[var(--tint)]'}`}>{conversation && (conversation.unreadCount === 0 ? "" : (conversation.unreadCount > 9 ? "+9" : conversation.unreadCount)) }</span>
           
        </button>
    )
}


export default Conversation;
