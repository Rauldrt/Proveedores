'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  onRecommendSuppliers,
  type FormState,
} from '../_actions/recommend-action';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, PartyPopper, Terminal, Users } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form, FormDescription } from '@/components/ui/form';
import { useForm } from 'react-hook-form';

const sampleOrderNeeds = `Requerimos 200 unidades de "Teclado Mecánico RGB" y 100 unidades de "Monitor Curvo 27". La entrega debe ser antes del próximo mes. La calidad es prioritaria.`;

const sampleSupplierPerformance = JSON.stringify(
  [
    {
      supplierName: 'Tech Solutions Global',
      avgDeliveryTime: '5 días',
      qualityRating: '4.8/5',
      pricePerUnit: { 'Teclado Mecánico RGB': 45.5, 'Monitor Curvo 27': 210.0 },
    },
    {
      supplierName: 'Hardware Express',
      avgDeliveryTime: '2 días',
      qualityRating: '4.5/5',
      pricePerUnit: { 'Teclado Mecánico RGB': 48.0, 'Monitor Curvo 27': 215.5 },
    },
     {
      supplierName: 'Oficina Central',
      avgDeliveryTime: '7 días',
      qualityRating: '4.9/5',
      pricePerUnit: { 'Teclado Mecánico RGB': 44.0 },
    },
  ],
  null,
  2
);

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Recomendando...
        </>
      ) : (
        <>
          <Users className="mr-2 h-4 w-4" />
          Recomendar Proveedores
        </>
      )}
    </Button>
  );
}

export function RecommendSupplierForm() {
  const [state, formAction] = useActionState<FormState, FormData>(
    onRecommendSuppliers,
    {
      message: '',
    }
  );
  
  const form = useForm();

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form action={formAction} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="orderNeeds">Necesidades del Pedido</Label>
              <Textarea
                id="orderNeeds"
                name="orderNeeds"
                rows={12}
                defaultValue={sampleOrderNeeds}
              />
              <FormDescription>
                  Describa los artículos, cantidades y fecha de entrega deseada.
              </FormDescription>
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplierPerformanceData">
                Datos de Rendimiento de Proveedores (JSON)
              </Label>
              <Textarea
                id="supplierPerformanceData"
                name="supplierPerformanceData"
                rows={12}
                defaultValue={sampleSupplierPerformance}
              />
              <FormDescription>
                  Un array de objetos con datos históricos de los proveedores.
              </FormDescription>
            </div>
          </div>

          <SubmitButton />
        </form>
      </Form>

      {state.issues && (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error de Validación</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5">
              {state.issues.map((issue, index) => (
                <li key={index}>{issue}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {state.message && !state.issues && !state.data && (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {state.data && (
        <div>
          <Alert
            variant="default"
            className="mb-6 bg-primary/10 border-primary/20"
          >
            <PartyPopper className="h-4 w-4 text-primary" />
            <AlertTitle className="text-primary font-bold">
              ¡Recomendación Generada!
            </AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle>Proveedores Recomendados</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="prose prose-sm max-w-none text-foreground">
                    <pre className="whitespace-pre-wrap p-4 bg-secondary/50 rounded-md">{state.data.recommendedSuppliers}</pre>
                </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
