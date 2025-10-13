'use server';
/**
 * @fileOverview Recommends optimal suppliers for new orders based on historical performance and order needs.
 *
 * - recommendOptimalSuppliers - A function that handles the supplier recommendation process.
 * - RecommendOptimalSuppliersInput - The input type for the recommendOptimalSuppliers function.
 * - RecommendOptimalSuppliersOutput - The return type for the recommendOptimalSuppliers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendOptimalSuppliersInputSchema = z.object({
  orderNeeds: z
    .string()
    .describe('Description of the order requirements including items, quantity and delivery date.'),
  supplierPerformanceData: z
    .string()
    .describe(
      'Data about the historical performance of suppliers (delivery times, quality, prices).'
    ),
});
export type RecommendOptimalSuppliersInput = z.infer<typeof RecommendOptimalSuppliersInputSchema>;

const RecommendOptimalSuppliersOutputSchema = z.object({
  recommendedSuppliers: z
    .string()
    .describe('A list of recommended suppliers with reasons for each recommendation.'),
});
export type RecommendOptimalSuppliersOutput = z.infer<typeof RecommendOptimalSuppliersOutputSchema>;

export async function recommendOptimalSuppliers(
  input: RecommendOptimalSuppliersInput
): Promise<RecommendOptimalSuppliersOutput> {
  return recommendOptimalSuppliersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendOptimalSuppliersPrompt',
  input: {schema: RecommendOptimalSuppliersInputSchema},
  output: {schema: RecommendOptimalSuppliersOutputSchema},
  prompt: `You are an AI assistant specialized in supply chain management. Based on the description of the order requirements and the data of historical supplier performance, recommend the optimal suppliers.

Order Requirements: {{{orderNeeds}}}

Supplier Performance Data: {{{supplierPerformanceData}}}

Provide a detailed recommendation of suppliers, including the reasons for your choices based on the performance data. Focus on suppliers that meet the order requirements efficiently and effectively. The recommendation should include specific reasons for choosing each supplier based on their historical performance (delivery times, quality, prices) in relation to the current order needs.
`,
});

const recommendOptimalSuppliersFlow = ai.defineFlow(
  {
    name: 'recommendOptimalSuppliersFlow',
    inputSchema: RecommendOptimalSuppliersInputSchema,
    outputSchema: RecommendOptimalSuppliersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
