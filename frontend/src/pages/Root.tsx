import Button from "@/components/common/Button";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { useToast } from "@/providers/ToastProvider";
import { Link } from "react-router";


export default function Root() {
  const {showToast} = useToast()
  return (
    <div className="p-6 flex  gap-10">
        This will be the root
    </div>
  )
}