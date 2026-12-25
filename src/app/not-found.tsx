import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { getContent } from "@/lib/content";

export const metadata = { title: "Not found" };

export default function NotFound() {
  const { messages } = getContent().site;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-6">
      <h1 className="sr-only">Page not found</h1>
      <EmptyState title={messages.notFoundTitle} text={messages.notFoundText}>
        <Button href="/" variant="main" icon="back">
          Office
        </Button>
      </EmptyState>
    </main>
  );
}
