
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Workspace from '@/components/workspace/Workspace';

export default function DevPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="text-center py-2 bg-muted text-muted-foreground">
          <p className="text-sm">🧪 Estás en el <strong>espacio de pruebas</strong>. Los cambios aquí son independientes de la página principal.</p>
        </div>
        <Workspace />
      </main>
      <Footer />
    </div>
  );
}
