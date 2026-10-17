export interface UserProfile {
  full_name: string;
  bio: string | null;
  image_url: string | null;
  country: string | null;
  travel_style: string[] | null;
}

export interface Friendship {
  id: number;
  status: string;
  requester_id: string;
  addresse_id: string;
  conversation_id: string | null
}

export interface APIData {
  profile: UserProfile;
  friendship: Friendship | null;
}

export interface FriendshipItem {
  friend_id: string;
  id: number;
  image_url: string | null;
  full_name: string;
}