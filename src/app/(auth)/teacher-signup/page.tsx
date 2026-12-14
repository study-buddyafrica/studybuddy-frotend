import { redirect } from "next/navigation";

export default function TeacherSignUpRedirect() {
  redirect("/signup?role=teacher");
}
