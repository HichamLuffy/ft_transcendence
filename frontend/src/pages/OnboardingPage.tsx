import Button from "@/components/common/Button";
import { COUNTRIES, TRAVEL_STYLES } from "@/lib/statics";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  ArrowRight,
  Camera,
  Coffee,
  Flower2,
  Landmark,
  Mountain,
  TreePine,
  Umbrella,
  Upload,
  Utensils,
  Map,
} from "lucide-react";

import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";


const iconMap = {
  Camera,
  Mountain,
  Map,
  Coffee,
  Landmark,
  TreePine,
  Utensils,
  Umbrella,
  Flower2,
};

interface ProfileStepProps {
  onNext: () => void;
}

const ALLOWED_TYPES = ['image/png', 'image/jpeg'];
const MAX_SIZE = 3 * 1024 * 1024; // 3MB


function ProfileStep({ onNext }: ProfileStepProps) {
  const { user } = useAuth();
  const [preview, setPreview] = useState<string | null>(
    user?.image_url || null,
  );
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

        if (!file) return;

        if(!ALLOWED_TYPES.includes(file.type)) {
            showToast('Only PNG or JPG images are allowed', "error");
            e.target.value = '';
            return;
        }

        if (file.size > MAX_SIZE) {
            showToast('Image must be 3MB or smaller', "error");
            e.target.value = '';
            return;
        }

        setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const form_data = new FormData(e.currentTarget);
    if (form_data.get("country") === "none") form_data.delete("country");


    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        credentials: "include",
        body: form_data,
      });

      const json = await res.json();

      if (!json.success) {
        throw new Error(json.message || "Could not update profile");
      }


      onNext();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update data",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="flex flex-col items-center gap-6 w-full"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col items-center gap-2">
        <div
          className="block rounded overflow-hidden border 
                 w-20 h-20 relative "
        >
          {preview ? (
            <img
              src={preview}
              alt="Selected profile"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted/30" />
          )}
        </div>
        <input
          id="image-upload"
          type="file"
          name="image"
          hidden
          accept="image/png, image/jpeg, .png, .jpg, .jpeg"
          onChange={handleFileChange}
        />
        <label
          htmlFor="image-upload"
          className="px-2 py-1 cursor-pointer border text-sm rounded-full"
        >
          upload new <Upload size={14} className="inline" />
        </label>
      </div>

      <div className="flex items-center gap-6 w-full flex-wrap">
        <div className="flex flex-col flex-1">
          <label
            htmlFor="full_name"
            className="text-xs text-secondary-foreground"
          >
            Full name
          </label>
          <input
            id="full_name"
            type="text"
            name="full_name"
            defaultValue={user?.full_name}
            placeholder="Ayoub Alahyane"
            className="border rounded py-2 px-3 text-sm  bg-white"
          />
        </div>
        <div className="flex flex-col flex-1">
          <label
            htmlFor="country"
            className="text-xs text-secondary-foreground"
          >
            Select country
          </label>
          <select
            defaultValue={user?.country || "none"}
            name="country"
            id="country"
            className="text border py-2 px-3 rounded  bg-white"
          >
            <option value="none">No selection</option>
            {COUNTRIES.map((c) => (
              <option value={c} key={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col w-full">
        <label htmlFor="bio" className="text-sm text-secondary-foreground">
          Say something about you
        </label>
        <input
          maxLength={1000}
          id="bio"
          name="bio"
          placeholder="Start typing..."
          className="border rounded py-2 px-3  text w-full bg-white"
        />
      </div>

      <div className="flex justify-between w-full">
        <Button variant={"ghost"} type="button" onClick={onNext}>
          Skip
        </Button>
        <Button
          type="submit"
          disabled={loading}
          onClick={async () => await handleSubmit}
        >
          Next
          <ArrowRight size={16} />
        </Button>
      </div>
    </form>
  );
}




function UserStyle({ onNext }: ProfileStepProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const {showToast} = useToast();

  const toggleSelection = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n != name) : [...prev, name],
    );
  };


  const handleSubmit = async () => {
    
    try{
      const joined = selected.join(", ")

      const form_data = new FormData()

      form_data.set("travel_style", joined)

      const res = await fetch("/api/users/me", {
        method: "PATCH",
        credentials: "include",
        body: form_data,
      });

      const json = await res.json();

      if (!json.success) {
        throw new Error(json.message || "Could not update profile");
      }
      onNext();
    }
    catch(err){
      showToast(err instanceof Error ? err.message : "Could not update profile", "error")
    }
  }

  return (
    <div>
      <h5 className="font-bold text-secondary-foreground">
        Select the travel styles and places you love most to customize your
        journey. ({selected.length}/3 selected)
      </h5>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 mt-6">
        {TRAVEL_STYLES.map((category) => {
          const Icon = iconMap[category.icon as keyof typeof iconMap];
          const isSelected = selected.includes(category.name);
          const isDisabled = !isSelected && selected.length >= 3;

          return (
            <button
              disabled={isDisabled}
              key={category.name}
              type="button"
              onClick={() => toggleSelection(category.name)}
              className={cn(
                "flex flex-col items-center justify-center rounded border p-2 transition-colors",
                isSelected && "border-primary bg-primary/10",
                !isSelected &&
                  !isDisabled &&
                  "border-border bg-card/50 hover:bg-muted/50 cursor-pointer",
                isDisabled &&
                  "opacity-40 border-muted bg-muted/20 grayscale cursor-not-allowed pointer-events-none",
              )}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{
                  color: isDisabled ? undefined : category.color,
                }}
              >
                <Icon className="h-5 w-5" />
              </div>

              <span
                className={cn(
                  "text-sm font-medium tracking-tight",
                  isDisabled ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {category.name}
              </span>
            </button>
          );
        })}
      </div>

       <div className="flex justify-end w-full mt-6">
        {/* <Button variant={"ghost"} type="button" onClick={onNext}>
          Skip
        </Button> */}
        <Button
          disabled={selected.length == 0}
          // type="submit"
        //   disabled={loading}
          onClick={async () => await handleSubmit()}
        >
          Finish
        
        </Button>
      </div>
    </div>
  );
}


const TOTAL_STEPS = 2;

function OnboardingPage() {
  const [step, setStep] = useState(1);
  const naviagte = useNavigate()

  useEffect(()=>
    {
      if (step > 2) {
        localStorage.removeItem("need_onboarding");
        naviagte("/home", {replace: true})
      }

  }, [step])

  if (!localStorage.getItem("need_onboarding")){
    return <Navigate to={"/home"}/>
  }

  return (
    <main className="h-screen flex items-center justify-center md:p-1 relative overflow-hidden">
      <section
        className="md:w-1/2 flex flex-col w-full 
            gap-4 p-10  z-10   
            max-w-xl md:border border-primary/30 shadow-sm shadow-secondary/5  rounded-xl bg-secondary/5 "
      >
        <div className="text-center">
          <h1 className="text-2xl text-primary  font-bold">
            Welcome to Waypoint
          </h1>
          <p className="text-secondary-foreground text-sm">
            Let's set your profile
          </p>
        </div>

        {step === 1 ? (
          <ProfileStep onNext={() => setStep((prev) => prev + 1)} />
        ) : (
          <UserStyle onNext={() => setStep((prev) => prev + 1)} />
        )}

        <div className="flex gap-1 items-center justify-center">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
            return (
              <div
                onClick={() => setStep(idx + 1)}
                key={idx}
                className={cn(
                  "h-2 w-10 rounded-full bg-secondary",
                  step >= idx + 1 && "bg-primary",
                )}
              ></div>
            );
          })}
        </div>

        {/* <div className="text-secondary-foreground text-center text-xs ">
          Step {step} / {TOTAL_STEPS}
        </div> */}
      </section>
    </main>
  );
}

export default OnboardingPage;
