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

// type ConversationProps = ConversationData & {
//   onSelect: (conversation: ConversationData) => void;
//   selected?: boolean;
// };

// function Conversation({onSelect,id, image, title, lastMessage, unreadCount=0, selected}: ConversationProps)
// {
//     return (
//         <button 
//             type='button'

//             onClick={() => onSelect({id, image, title, lastMessage, unreadCount})}
//         className={`group relative flex w-full items-center gap-3 border-b border-blue-100/70 px-4 py-3.5 text-left transition-colors
//             ${selected ? "bg-blue-100" : "bg-white hover:bg-blue-50/70" }`}
//             >
//         <span className={`absolute inset-y-3 left-0 w-1 rounded-r-full transition-colors ${selected ? "bg-primary" : "bg-transparent"}`} />

//         <img src={image} alt="" className='size-11 shrink-0 rounded-full object-cover ring-2 ring-white'/>
            
//             <div className='min-w-0 flex-1'>
                
//             <h2 className='truncate text-sm font-semibold text-foreground' >{title}</h2>
//             <p className='truncate text-xs text-muted-foreground'>{lastMessage}</p>
//             </div>
//             { unreadCount > 0 && 
//                 (   <span className="   grid 
//                                         size-6 
//                                         place-items-center 
//                                         rounded-full 
//                                         bg-primary 
//                                         text-xs 
//                                         font-semibold 
//                                         text-primary-foreground">
//                     {unreadCount < 10 ? unreadCount : '9+'}
//                     </span> 
//                 ) 
//             }
//         </button>
        
//     )
// }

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
            <img src={info && info.image}></img>
            <div>
            <h1>{info && info.name} </h1>
            {/* <h1>id: {info && info.id} </h1> */}
            <p>{info && info.lastMessage} </p>
            {/* {<h1>members: {info && info.members.map((m:string)=> (<p key={m}>{m}</p>))}</h1>} */}
            </div>
            <span className="ml-auto">{info && info.unreadCount > 0 && info.unreadCount > 9 ? "+9" : info?.unreadCount }</span>
        </button>
    )

}


export default Conversation;
