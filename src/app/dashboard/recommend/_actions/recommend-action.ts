'use server';

import {
  recommendOptimalSuppliers,
  type RecommendOptimalSuppliersInput,
  type RecommendOptimalSuppliersOutput,
} from '@/ai/flows/recomendar-proveedores-optimos';
import { z } from 'zod';

const formSchema = z.object({
  orderNeeds: z
    .string()
    .min(10, 'La descripción de las necesidades del pedido es muy corta.'),
  supplierPerformanceData: z
    .string()
    .min(10, 'Los datos de rendimiento de proveedores son requeridos.'),
});

export type FormState = {
  message: string;
  fields?: Record<string, string>;
  issues?: string[];
  data?: RecommendOptimalSuppliersOutput;
};

export async function onRecommendSuppliers(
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

  const input: RecommendOptimalSuppliersInput = {
    orderNeeds: parsed.data.orderNeeds,
    supplierPerformanceData: parsed.data.supplierPerformanceData,
  };

  try {
    const result = await recommendOptimalSuppliers(input);
    return {
      message: 'Recomendación generada con éxito.',
      data: result,
    };
  } catch (error: any) {
    return {
      message: `Error al generar la recomendación: ${error.message || 'Error desconocido'}`,
      fields: parsed.data,
    };
  }
}
