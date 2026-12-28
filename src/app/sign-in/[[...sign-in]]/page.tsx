import { SignIn } from "@clerk/nextjs";

// Signed-out visitors to /dashboard and other protected pages are redirected
// here. Clerk returns them to the page they wanted via ?redirect_url.
export default function SignInPage() {
  return (
    <div className="flex justify-center py-8">
      <SignIn signUpUrl="/sign-up" fallbackRedirectUrl="/dashboard" />
    </div>
  );
}
