import { getBrand } from "@/site/site";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const brand = await getBrand();
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <LoginForm wordmark={brand.wordmark} />
    </div>
  );
}
