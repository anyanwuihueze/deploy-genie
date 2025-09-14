import Link from 'next/link';
import { Logo } from './icons/logo';
import { Button } from './ui/button';
import { Github } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex items-center h-14 max-w-screen-2xl">
        <div className="flex items-center mr-4">
          <Link href="/" className="flex items-center mr-6 space-x-2">
            <Logo className="w-8 h-8" />
            <span className="hidden font-bold sm:inline-block">
              Deploy Genie
            </span>
          </Link>
        </div>
        <div className="flex items-center justify-end flex-1 space-x-2">
          <Button variant="ghost" size="icon" asChild>
            <a
              href="https://github.com/FirebaseExtended/ai-apps-monorepo/tree/main/templates/next-genkit-app"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="w-5 h-5" />
              <span className="sr-only">GitHub</span>
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
