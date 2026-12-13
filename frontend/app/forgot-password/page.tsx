import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Reset Password", robots: { index: false } };

export default function Forgot() {
  return <AuthForm mode="forgot" />;
}
