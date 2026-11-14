
import { MapPin } from "lucide-react";
import { useParams } from "react-router";


export type ConversationInfo = {
    id:string,
    name:string,
    image:string,
    lastMessage:string
    updated_at:string
    unreadCount:number
    type:string 
    target_url:string
    members:[{id:string, full_name: string, img:string, isBlocked:boolean}]
}


function Conversation({onSelect, conversation}: {onSelect:(id: string) => void, conversation:ConversationInfo})
{
    const {id} = useParams()


    return (
        <button type="button" 
            onClick={() => onSelect(conversation.id) }  
            className={`flex -b w-full items-center gap-6 px-4 py-4 text-left ${id === conversation.id && 'bg-[var(--tint)] border-r-4 border-[var(--accent-deep)]'} hover:bg-[var(--tint)] cursor-pointer`}
        >
            {conversation?.type === 'pair' ?
                <img referrerPolicy="no-referrer" src={conversation?.image || "/default.png"} className="size-12 rounded-full object-cover"></img>
                : <span className="size-12 flex bg-[var(--tint)] rounded-full p-2 ">
                    <MapPin className=" m-auto  text-[var(--accent)] " size={26} />
                   </span>
            }
            <div>
                <h1 className="font-semibold" >{conversation.name} </h1>
                <p className="text-muted-foreground flex-1">{conversation.lastMessage === "" ? "..." : (conversation?.lastMessage.slice(0, 22) + (conversation.lastMessage.length > 15 ? " ..." : ""))} </p>
            </div>
            <span 
                className={`ml-auto flex items-center justify-center rounded-full size-8 ${conversation.unreadCount && 'bg-[var(--accent)] border-2 border-white  text-[var(--tint)]'}`}
            >
                {(conversation.unreadCount === 0 ? "" : (conversation.unreadCount > 9 ? "+9" : conversation.unreadCount)) }
            </span>
        </button>
    )
}


export default Conversation;
