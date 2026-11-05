import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { ClipboardCopy, Trash2 } from "lucide-react";
import Loading from "./Loading";
import Button from "./common/Button";

type publicApiRead = {
    exist: boolean,
    last_used_at: string,
    key: string,
}

function PublicApi() {
    const { showToast } = useToast()

    const [apiKey, setApiKey] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const [exist, setExist] = useState(false)
    const [ready, setReady] = useState(false)


    async function get_key() {
        setIsLoading(true)
        await customFetch('/users/me/api_key')
            .then((res) => {
                const data: publicApiRead = res.data;
                if (data.exist) setExist(true);
                setError(false)
            }
            ).catch(() => {
                setError(true);
                setExist(false);
                setApiKey('');
            })
            .finally(() => setIsLoading(false))
    }

    useEffect(() => {
        get_key();
    }, [])

    // if (error)
    //     return <p>failed to load the key</p>


    async function generateKey() {
        setIsLoading(true);
        await customFetch('/users/me/api_key', { method: 'POST' })
            .then((res) => {
                const data: publicApiRead = res.data;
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
            .finally(() => setIsLoading(false))
    }

    async function deleteKey() {

        setIsLoading(true);
        await customFetch('/users/me/api_key', { method: 'DELETE' }).then(() => {
            setError(false)
            setApiKey('')
            setExist(false)
            setReady(false)
        })
            .catch(() => {
                setError(true)
            })
            .finally(() => {
                setIsLoading(false)
            })
    }



    async function copyToClipboard() {
        await navigator.clipboard.writeText(apiKey)
        showToast('api key coppied', 'info')
    }


    return (
        <div>
            <h1 className=" font-bold text-secondary-foreground text-lg  uppercase mb-3">API KEY</h1>
            {isLoading
                ? <Loading />
                : error
                    ? <p>"failed"</p>
                    : <div className="flex flex-col gap-y-4">
                        <h4 className="underline font-mono text-muted-foreground">Limit: 60 requests per minute</h4>
                        <div className="flex items-center justify-between">
                            <Button onClick={generateKey} variant={exist ? "secondary" : "primary"}>
                                {exist ? 'Generate New Key' : 'Generate Key'}
                            </Button>

                            <div className="flex items-center gap-2">
                                {ready && (
                                    <ClipboardCopy
                                        className="size-9 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                                        onClick={copyToClipboard}
                                    />
                                )}
                                {exist && (
                                    <Trash2
                                        className="size-9 p-2 rounded-md text-destructive/80 hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                                        onClick={deleteKey}
                                    />
                                )}
                            </div>
                        </div>

                        {exist && (
                            <p className="text-sm font-medium text-destructive/90">
                                Warning: Generating a new key will instantly disable your existing one.
                            </p>
                        )}

                        {ready && (
                            <div className="flex flex-col gap-y-2 pt-2">
                                <input
                                    className="w-full font-mono rounded-md border border-input bg-muted/30 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                                    readOnly
                                    value={apiKey}
                                />
                                <p className="text-xs font-medium text-destructive">
                                    Please copy your API key now. For your security, you will not be able to see it again once you close this window.
                                </p>
                            </div>
                        )}
                    </div>
            }

        </div>
    )

}

export default PublicApi