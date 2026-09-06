import { customFetch } from "./utils";

export async function sendFriendRequest(to: string) {

    const res = await customFetch("/friends", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ addresse_id: to })
    })


    if (!res.success) {
        throw new Error(res.message || "Error friending")
    }
    return res;
}

export async function deleteFriendship(id: number) {

    const res = await customFetch(`/friends/${id}`, {
        method: 'DELETE'
    })


    if (!res.success) {
        throw new Error(res.message || "Error deleting")
    }
    return res;
}