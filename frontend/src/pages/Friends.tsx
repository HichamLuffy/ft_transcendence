
import MiniSearchFunctionality from "@/components/friends/MiniSearchFunctionality";
import FriendsTracker from "@/components/friends/FriendsTracker";
import SplittedPage from "@/components/SplittedPage";



function Friends() {

  return (
    // <main className="flex h-full">
    //   <div className="flex-1">
    //     <FriendsTracker />
    //   </div>

    //   <div className="p-1 border-l w-1/4 max-lg:hidden">

    //       <MiniSearchFunctionality />
    //   </div>
    // </main>
    <SplittedPage left={<FriendsTracker />} right={<MiniSearchFunctionality />}/>
  );
}

export default Friends;
