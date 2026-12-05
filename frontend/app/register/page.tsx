import { notFound } from "next/navigation";
import { ACCOUNTS_ENABLED } from "@/lib/site";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Create Account" };

export default function Register() {
  if (!ACCOUNTS_ENABLED) notFound();
  return <AuthForm mode="register" />;
}
