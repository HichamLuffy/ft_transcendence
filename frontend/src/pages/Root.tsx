import Button from "@/components/common/Button";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { useToast } from "@/providers/ToastProvider";
import { Link } from "react-router";


export default function Root() {
  const {showToast} = useToast()
  return (
    <div className="p-6 flex  gap-10">
        welocme to root
        here are some useful links
        <Link to={"/auth/login"}>login</Link>
        <Link to={"/auth/register"}>register</Link>
        <Link to={"/test"}>protected</Link>

        <Button onClick={()=> showToast("Invalid email or password", "success")}>Test toast</Button>
hh
        <GoogleAuthButton />
    </div>
  )
}