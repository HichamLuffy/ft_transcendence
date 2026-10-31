import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { ClipboardCopy, Trash2 } from "lucide-react";
import Loading from "./Loading";
import Button from "./common/Button";

type publicApiRead = {
    exist:boolean,
    last_used_at: string,
    key: string,
}

function PublicApi(){
    const { showToast } = useToast()

    const [apiKey, setApiKey] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const [exist, setExist] = useState(false)
    const [ready, setReady] = useState(false)
    

    async function get_key()
    {
        setIsLoading(true)
        await customFetch('/users/me/api_key')
        .then((res) => 
            {
                const data : publicApiRead = res.data;
                if (data.exist) setExist(true) ;
                setError(false)
            }
        ).catch(() => {
            setError(true);
            setExist(false);
            setApiKey('');})
        .finally(() => setIsLoading(false))
    } 

    useEffect( () =>  {
        get_key();
    }, [])

    // if (error)
    //     return <p>failed to load the key</p>


    async function generateKey(){
        setIsLoading(true);
        await customFetch('/users/me/api_key', {method:'POST'})
        .then((res) => {
            const data : publicApiRead  = res.data;
            setApiKey(data.key);
            setExist(true);
            setError(false);
            setReady(true);
            showToast("new API key generated", "success");
        })
        .catch(() => {
            setError(true)
            setExist(false)
            setApiKey('')
        })
        .finally(()=> setIsLoading(false))
    }

    async function deleteKey(){
        
        setIsLoading(true);
        await customFetch('/users/me/api_key', {method: 'DELETE'}).then(()=>{
            setError(false)
            setApiKey('')
            setExist(false)
            setReady(false)
        })
        .catch(()=>{
            setError(true)
        })
        .finally(()=> {
            setIsLoading(false)
        })
    }
    


    async function copyToClipboard(){
        await navigator.clipboard.writeText(apiKey)
        showToast('api key coppied', 'info')
    }


    return (
        <div>
            <h1 className=" font-bold text-secondary-foreground text-lg  uppercase mb-3">public api</h1>
            {isLoading 
                ? <Loading></Loading>
                : error
                    ? <p>"failed"</p>  
                    : <div className={`flex flex-col gap-y-3`} >
                        <div className="flex ">
                            <Button onClick={generateKey}>{exist ? 'generate new key' : 'generate key'}</Button>
                            <div className="flex-1"></div>
                            <ClipboardCopy className={`${ready ? '' : 'hidden'} text-ring/80 p-1 bg-muted/10 size-10`} onClick={copyToClipboard}></ClipboardCopy>
                            <Trash2  className={`${exist ? '' : 'hidden'} text-destructive/80 p-1 bg-muted/10 size-10`} onClick={deleteKey}></Trash2>
                        </div>
                        {exist && <p className="font-bold text-red-400">generating new key will desable the old key</p>}
                        {ready && 
                            <div className="flex flex-col" >
                                <input className="flex-1 border-2 px-2 py-1"  readOnly value={apiKey}/>
                                <p className="text-red-500 font-bold" >copy the api key before closing this window or you will loose it forever or generate a new one</p>
                            </div>
                        }
                    </div>
            }

        </div>
    )

}

export default PublicApi