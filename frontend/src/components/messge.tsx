
import { useAuth } from "@/providers/AuthProvider"
import { useNavigate } from "react-router";

export type ChatMessage = {
    id: string,
    content: string,
    sender_id: string,
    created_at: string,
    img: string,
    full_name: string,
}


function Message({ message, isHead, isLast }: { message: ChatMessage, isHead: boolean, isLast: boolean }) {
    const user_id = useAuth().user?.user_id
    const date  = message.created_at.match(/\d{4}-\d\d-\d\d/);
    const hours = message.created_at.match(/T([^.]*)/)?.[1].match(/\d\d:\d\d/);
    
    const navigate = useNavigate()
    


    return (
    <div className={`flex w-full gap-1 ${ message.sender_id === user_id ? "justify-start flex-row-reverse" : "justify-start" }`} >

        <div className="size-10">
            {isHead && <img onClick={() => navigate(`/profile/${message.sender_id}`)} referrerPolicy="no-referrer" src={message.img || "/default.png"} className="rounded-full size-12 object-cover"></img>}
        </div>
        <div className="flex flex-col  max-w-[80%] items-start gap-x">
            <div
                className={`rounded-2xl border px-4 py-2 text-lg   ${
                    message.sender_id === user_id
                    ? `rounded-tr-xs ${isHead ? '' : 'rounded-tr-xs mt-0'} bg-[var(--accent-deep)] text-primary-foreground`
                    : `rounded-tl-xs ${isHead ? 'rounded-tl-xs' : ''} bg-[var(--tint)] text-foreground`
                }`}
            >
                {isHead && <h1 className={`  ${message.sender_id === user_id ? "text-right " : "" } `}>{message.full_name}</h1>}
                <p className="whitespace-pre-wrap wrap-break-word">{message.content}</p>

                <p className={`mt-1 text-[10px] opacity-70 ${ message.sender_id === user_id ? "text-right" : "text-left"}`} >
                    {message.created_at !== "now" ? `${date} | ${hours}` : "now"}
                </p>
            </div>
        </div>
    </div>
);
}

export default Message;