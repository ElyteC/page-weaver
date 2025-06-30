
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Workspace from '@/components/workspace/Workspace';

export default function EditorHomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <Workspace />
      </main>
      <Footer />
    </div>
  );
}
