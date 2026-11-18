import { customFetch } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useEffect, useState } from "react";
import { useToast } from "@/providers/ToastProvider";
import { ClipboardCopy, ExternalLink, Trash2 } from "lucide-react";
import Loading from "./common/Loading";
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
  <h1 className="font-bold text-secondary-foreground text-lg uppercase mb-3">API KEY</h1>

  {isLoading ? (
    <Loading />
  ) : error ? (
    <p className="text-sm text-destructive">Failed to load your API key. Please try again.</p>
  ) : (
    <div className="flex flex-col gap-y-4">
      <div className="flex items-center justify-between">
        <Button onClick={generateKey} variant={exist ? "secondary" : "primary"}>
          {exist ? "Generate New Key" : "Generate Key"}
        </Button>

        <div className="flex items-center gap-1">
          {ready && (
            <button
              type="button"
              onClick={copyToClipboard}
              aria-label="Copy API key"
              title="Copy API key"
              className="grid size-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ClipboardCopy className="size-5" />
            </button>
          )}
          {exist && (
            <button
              type="button"
              onClick={deleteKey}
              aria-label="Delete API key"
              title="Delete API key"
              className="grid size-9 place-items-center rounded-md text-destructive/80 transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-5" />
            </button>
          )}
        </div>
      </div>

      {ready && (
        <input
          className="w-full rounded-md border border-input bg-muted/30 px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          readOnly
          aria-label="Your new API key"
          value={apiKey}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}

      <div className="rounded-md border bg-muted/30 p-3">
        <h2 className="text-sm font-bold text-muted-foreground">Notes</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-4 text-sm text-muted-foreground">
          <li>
            Limit: <span className="font-medium">60 requests per minute</span>.
          </li>
          {exist && (
            <li className="font-medium text-destructive/90">
              Generating a new key instantly disables your existing one.
            </li>
          )}
          {ready && (
            <li className="font-medium text-destructive">
              Copy your key now. For your security, you won't be able to see it again once you close this window.
            </li>
          )}
          <li>
            <a
              href="/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              Read the API documentation
              <ExternalLink size={14} />
            </a>{" "}
            for endpoints and usage.
          </li>
        </ul>
      </div>
    </div>
  )}
</div>
    )

}

export default PublicApi