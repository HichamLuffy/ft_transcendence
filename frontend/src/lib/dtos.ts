export interface UserProfile {
  full_name: string;
  bio: string | null;
  image_url: string | null;
  country: string | null;
  travel_style: string[] | null;
  last_seen: string | null
}

export interface Friendship {
  created_at: string;
  updated_at: string;
  id: number;
  requester_id: string;
  addresse_id: string;
  status: "pending" | "accepted" | "rejected";
  conversation_id: string | null
}


 interface UserMetaDada {
  total_friends:number
  total_trips: number
  total_places: number
}

export interface APIData {
  profile: UserProfile;
  friendship: Friendship | null;
  meta: UserMetaDada
}

export interface FriendshipItem {
  friend_id: string;
  id: number;
  image_url: string | null;
  full_name: string;
}