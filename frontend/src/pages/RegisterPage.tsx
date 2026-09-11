import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import RegisterForm from "@/components/RegisterForm";

function RegisterPage() {
  return (
    <section className="flex min-h-screen w-full">
      <div className="relative hidden md:block md:w-1/2 xl:w-2/3 overflow-hidden bg-card rounded-r-4xl">
        <video
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover scale-130"
        >
          <source src="/dexter.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/10" />
      </div>

      <div className="flex w-full md:w-1/2 xl:w-1/3 items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          <RegisterForm />

          <div className="flex items-center gap-1">
            <div className="h-px bg-secondary flex-1"></div>
            <div className="font-bold">OR</div>
            <div className="h-px bg-secondary flex-1"></div>
          </div>

          <div className="flex justify-center pt-2">
            <GoogleAuthButton />
          </div>
        </div>
      </div>
    </section>
  );
}

export default RegisterPage;
