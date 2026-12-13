import { notFound } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { SIGNIN_ENABLED } from "@/lib/site";

export const metadata = { title: "Create Account" };

export default function Register() {
  if (!SIGNIN_ENABLED) notFound();
  return <AuthForm mode="register" />;
}
