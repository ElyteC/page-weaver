import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Workspace from '@/components/workspace/Workspace';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Workspace />
      </main>
      <Footer />
    </div>
  );
}
