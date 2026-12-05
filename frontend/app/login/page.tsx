import AuthForm from "@/components/AuthForm";
import { ACCOUNTS_ENABLED } from "@/lib/site";

// While customer accounts are off, this page stays reachable at /login for the owner and staff only.
// It is not linked anywhere and is kept out of search engines.
export const metadata = { title: "Sign In", ...(ACCOUNTS_ENABLED ? {} : { robots: { index: false, follow: false } }) };

export default function Login() {
  return <AuthForm mode="login" />;
}
