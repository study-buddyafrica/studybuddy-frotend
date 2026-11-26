import { redirect } from "next/navigation";

export default function OnboardingRedirect() {
  redirect("/onboarding/student?step=2");
}
