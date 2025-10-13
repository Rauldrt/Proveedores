'use client';
import { useActionState, useFormStatus } from 'react';
import { onPredictDemand, type FormState } from '../_actions/predict-action';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { BrainCircuit, Loader2, PartyPopper, Terminal } from 'lucide-react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';

const sampleHistoricalOrders = JSON.stringify([
    {"productName": "Monitor 24\"", "quantity": 50, "date": "2023-10-01"},
    {"productName": "Teclado Mecánico", "quantity": 120, "date": "2023-10-05"},
    {"productName": "Monitor 24\"", "quantity": 55, "date": "2023-11-15"}
], null, 2);

const sampleMarketTrends = JSON.stringify({
    "Monitor 24\"": { "popularity": "en aumento", "competitorPrice": 149.99 },
    "Teclado Mecánico": { "popularity": "estable" }
}, null, 2);


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generando...
        </>
      ) : (
        <>
         <BrainCircuit className="mr-2 h-4 w-4" />
         Predecir Demanda
        </>
      )}
    </Button>
  );
}

export function PredictDemandForm() {
  const [state, formAction] = useActionState<FormState, FormData>(onPredictDemand, {
    message: '',
  });

  const formRef = useRef<HTMLFormElement>(null);
  const form = useForm();

  useEffect(() => {
    if (state.message && state.issues) {
      // Handle server-side validation errors
    }
    if (state.message && !state.issues) {
      // Handle success or general errors
    }
  }, [state]);

  return (
    <div className="space-y-6">
        <Form {...form}>
            <form
                ref={formRef}
                action={formAction}
                className="space-y-6"
            >
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="historicalOrders">Datos Históricos de Pedidos (JSON)</Label>
                        <Textarea
                            id="historicalOrders"
                            name="historicalOrders"
                            rows={12}
                            defaultValue={sampleHistoricalOrders}
                        />
                        <FormDescription>
                            Un array de objetos con productName, quantity, y date.
                        </FormDescription>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="marketTrends">Tendencias de Mercado (JSON)</Label>
                        <Textarea
                            id="marketTrends"
                            name="marketTrends"
                            rows={12}
                            defaultValue={sampleMarketTrends}
                        />
                        <FormDescription>
                            Un objeto con datos de popularidad, precios de competidores, etc.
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
        
        {state.message && !state.issues && !state.data &&(
             <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                    {state.message}
                </AlertDescription>
            </Alert>
        )}

        {state.data && (
            <div>
                <Alert variant="default" className="mb-6 bg-primary/10 border-primary/20">
                    <PartyPopper className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-primary font-bold">¡Predicción Completa!</AlertTitle>
                    <AlertDescription>
                        {state.message}
                    </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {state.data.map((item, index) => (
                        <Card key={index} className="flex flex-col">
                            <CardHeader>
                                <CardTitle>{item.productName}</CardTitle>
                                <CardDescription>Demanda predicha para el próximo período.</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col justify-between">
                                <div>
                                    <p className="text-4xl font-bold text-primary-foreground/90">{item.predictedDemand} <span className="text-lg font-normal text-muted-foreground">unidades</span></p>
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium">Confianza</span>
                                            <Badge variant="secondary">{(item.confidenceLevel * 100).toFixed(0)}%</Badge>
                                        </div>
                                        <Progress value={item.confidenceLevel * 100} />
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground mt-4 pt-4 border-t">{item.reasoning}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
}
