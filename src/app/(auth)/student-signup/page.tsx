import { redirect } from "next/navigation";

export default function StudentSignUpRedirect() {
  redirect("/signup?role=student");
}
