import { getBrand } from "@/site/site";
import { MAIN_STORE_ID } from "@/site/store-path";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const brand = await getBrand(MAIN_STORE_ID);
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <LoginForm wordmark={brand.wordmark} />
    </div>
  );
}
