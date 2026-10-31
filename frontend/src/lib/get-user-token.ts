import { customFetch } from "./utils";

export async function getUserToken() {
    const res = await customFetch("/auth/token");

    return res.access_token
}