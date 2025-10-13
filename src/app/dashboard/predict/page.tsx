import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PredictDemandForm } from './_components/predict-demand-form';

export default function PredictDemandPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
          Análisis Predictivo de Demandas
        </h1>
        <p className="text-muted-foreground mt-2">
          Utilice IA para predecir la demanda de productos basándose en el
          historial de pedidos y tendencias del mercado.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Predecir Demanda de Productos</CardTitle>
          <CardDescription>
            Proporcione los datos históricos de pedidos y las tendencias del
            mercado en formato JSON para obtener una predicción.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PredictDemandForm />
        </CardContent>
      </Card>
    </div>
  );
}
