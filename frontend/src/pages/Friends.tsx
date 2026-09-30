
import MiniSearchFunctionality from "@/components/friends/MiniSearchFunctionality";
import FriendsTracker from "@/components/friends/FriendsTracker";



function Friends() {

  return (
    <main className="flex h-full">
      <div className="flex-1">
        <FriendsTracker />
      </div>

      <div className="p-1 border-l w-1/4 max-lg:hidden">

          <MiniSearchFunctionality />
      </div>
    </main>
  );
}

export default Friends;
