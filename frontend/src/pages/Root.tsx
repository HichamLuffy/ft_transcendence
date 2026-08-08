import { Link } from "react-router";


export default function Root() {
  return (
    <div className="p-6 flex  gap-10">
        welocme to root
        here are some useful links
        <Link to={"/auth/login"}>login</Link>
        <Link to={"/auth/register"}>register</Link>
        <Link to={"/test"}>protected</Link>
    </div>
  )
}