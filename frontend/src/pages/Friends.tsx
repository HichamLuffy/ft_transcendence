import Tabs from "@/components/common/Tabs";
import React, { useEffect } from "react";

import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import { Link } from "react-router";
import Button from "@/components/common/Button";
import { deleteFriendship, sendFriendRequest } from "@/lib/friend-crud";
import { Search } from "lucide-react";
import MiniSearchFunctionality from "@/components/friends/MiniSearchFunctionality";
import FriendsTracker from "@/components/friends/FriendsTracker";



function Friends() {

  return (
    <main className="flex h-full">
      <div className="flex-1">
        <FriendsTracker />
      </div>

      <div className="p-1 border-l w-1/4">

          <MiniSearchFunctionality />
      </div>
    </main>
  );
}

export default Friends;
