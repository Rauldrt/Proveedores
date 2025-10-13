import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RecommendSupplierForm } from './_components/recommend-supplier-form';

export default function RecommendSupplierPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
          Recomendación Inteligente de Proveedores
        </h1>
        <p className="text-muted-foreground mt-2">
          Obtenga sugerencias de los proveedores más óptimos para nuevos pedidos
          basándose en el rendimiento histórico y sus necesidades.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recomendar Proveedores</CardTitle>
          <CardDescription>
            Describa los requisitos de su pedido y proporcione datos de
            rendimiento de los proveedores para obtener una recomendación de IA.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecommendSupplierForm />
        </CardContent>
      </Card>
    </div>
  );
}
