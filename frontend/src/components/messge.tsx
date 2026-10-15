
import { useAuth } from "@/providers/AuthProvider"


export type ChatMessage = {
    id: string,
    content: string,
    sender_id: string,
    created_at: string,
    img: string,
    full_name: string,
}

function Message({ message }: { message: ChatMessage }) {
    const user_id = useAuth().user?.user_id
    const date  = message.created_at.match(/\d{4}-\d\d-\d\d/);
    const hours = message.created_at.match(/T([^.]*)/)?.[1].match(/\d\d:\d\d/);
    return (
    <div
        className={`flex w-full gap-2  ${
            message.sender_id === user_id ? "justify-start flex-row-reverse" : "justify-start"
        }`}
    >
        <img src="/default.png" className="rounded-full h-12"></img>
        <div className="flex max-w-[80%] items-start gap-2">
            <div
                className={`min-w-0  rounded-2xl border px-4 py-2 text-lg wrap-anywhere ${
                    message.sender_id === user_id
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-white text-foreground"
                }`}
            >
                <h6 className={`mb-1 text-muted text-xs ${
                        message.sender_id === user_id
                            ? "text-right"
                            : "text-left"
                    }`}>{message.full_name}</h6>
                <p>{message.content}</p>

                <p
                    className={`mt-1 text-[10px] opacity-70 ${
                        message.sender_id === user_id
                            ? "text-right"
                            : "text-left"
                    }`}
                >
                    {message.created_at !== "now"
                        ? `${date} | ${hours}`
                        : "now"}
                </p>
            </div>
        </div>
    </div>
);
}

export default Message;