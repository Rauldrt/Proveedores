'use server';

import {
  predictProductDemand,
  type PredictProductDemandInput,
  type PredictProductDemandOutput,
} from '@/ai/flows/predecir-demanda-productos';
import { z } from 'zod';

const formSchema = z.object({
  historicalOrders: z.string().min(1, 'Los datos históricos son requeridos.'),
  marketTrends: z.string().min(1, 'Las tendencias de mercado son requeridas.'),
});

export type FormState = {
  message: string;
  fields?: Record<string, string>;
  issues?: string[];
  data?: PredictProductDemandOutput;
};

export async function onPredictDemand(
  prevState: FormState,
  data: FormData
): Promise<FormState> {
  const formData = Object.fromEntries(data);
  const parsed = formSchema.safeParse(formData);

  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const key of Object.keys(formData)) {
      fields[key] = formData[key].toString();
    }
    return {
      message: 'Formulario inválido.',
      fields,
      issues: parsed.error.issues.map(issue => issue.message),
    };
  }
  
  const input: PredictProductDemandInput = {
    historicalOrders: parsed.data.historicalOrders,
    marketTrends: parsed.data.marketTrends,
  };

  try {
    const result = await predictProductDemand(input);
    return {
      message: 'Predicción generada con éxito.',
      data: result,
    };
  } catch (error: any) {
    return {
      message: `Error al generar la predicción: ${error.message || 'Error desconocido'}`,
      fields: parsed.data,
    };
  }
}
