import ButtonAreYouSure from "@/components/common/ButtonAreYouSure";
import { useAuth } from "@/providers/AuthProvider";

function Home() {
  const { user } = useAuth();

  return (
    <div className="bg-background">
      Welcome home {user?.full_name.split(" ")[0]}
      <ButtonAreYouSure
        message={"This is action cannot be undone, tyou will no longer be friend with jhon his is action cannot be undone, tyou will no longer be friend with jhon his is action cannot be undone, tyou will no longer be friend with jhon"}
        title="test test"
        description={""}      >
        delete
      </ButtonAreYouSure>
    </div>
  );
}

export default Home;
