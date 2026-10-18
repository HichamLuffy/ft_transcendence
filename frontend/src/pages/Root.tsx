import { ArrowRight } from "lucide-react";
import { Link } from "react-router";


export default function Root() {
  
  return (
     <main className="bg-white h-[10000px] relative">
      <nav className="p-2 sticky top-3 bg-white/70 backdrop-blur-md rounded-full
       border border  flex justify-between items-center z-50">
        <div className="px-4">
          <Link to={"/legals/privacy-policy"}>privacy policy</Link>
        </div>
        <Link
          to="/home"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1 rounded-full font-bold"
        >
          <span className="block">Get Started</span>
          <ArrowRight size={18} />
        </Link>
      </nav>
      <div className="overflow-hidden relative">
        <img src="/friends.png" className="w-full h-full object-cover" />

        <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent"></div>

        <div className="absolute top-1/2 left-10 right-10 z-10 text-white">
          <h1 className="lg:text-[188px] font-bold">Waypoint.</h1>
          <p className="lg:text-[100px] mt-2 text-secondary">Explore, Connect and Organize trips.</p>
        </div>
      </div>
    </main>
  )
}
