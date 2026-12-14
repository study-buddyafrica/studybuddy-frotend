import { redirect } from "next/navigation";

export default function ParentSignUpRedirect() {
  redirect("/signup?role=parent");
}
