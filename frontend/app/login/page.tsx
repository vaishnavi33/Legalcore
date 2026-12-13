import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign In", robots: { index: false, follow: false } };

export default function Login() {
  return <AuthForm mode="login" />;
}
