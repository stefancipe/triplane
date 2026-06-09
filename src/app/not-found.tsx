import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <MapPin className="mb-4 h-12 w-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-muted-foreground">
        This trip or share link doesn&apos;t exist.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Go to dashboard</Link>
      </Button>
    </div>
  );
}
