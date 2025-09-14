import Header from '@/components/header';
import HomeClient from '@/components/home-client';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 w-full max-w-5xl p-4 mx-auto md:p-6 lg:p-8">
        <HomeClient />
      </main>
    </div>
  );
}
