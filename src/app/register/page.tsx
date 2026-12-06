import { PageContainer } from "@/components/layout/PageContainer";
import { SignUpForm } from "@/components/auth/sign-up-form";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default function RegisterPage() {
  return (
    <PageContainer as="main" className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <SignUpForm />
    </PageContainer>
  );
}
