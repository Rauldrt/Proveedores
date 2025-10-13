// Use server directive is required when importing genkit flows into React components.
'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting product demand based on historical order data and market trends.
 *
 * The flow takes historical order data and market trends as input and uses an LLM to predict future product demand. This information can then be used to optimize inventory and prevent shortages.
 *
 * @fileOverview
 * - predictProductDemand - A function that predicts product demand.
 * - PredictProductDemandInput - The input type for the predictProductDemand function.
 * - PredictProductDemandOutput - The output type for the predictProductDemand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictProductDemandInputSchema = z.object({
  historicalOrders: z.string().describe('JSON string of historical order data, including product names, quantities, and dates.'),
  marketTrends: z.string().describe('JSON string of current market trends data, including product popularity, pricing changes, and competitor actions.'),
});

export type PredictProductDemandInput = z.infer<typeof PredictProductDemandInputSchema>;

const PredictedDemandItemSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  predictedDemand: z.number().describe('The predicted demand for the product in the next period.'),
  confidenceLevel: z.number().describe('A number between 0 and 1 indicating the confidence level of the prediction.'),
  reasoning: z.string().describe('The reasoning behind the demand prediction including which market trends or historical data points were most relevant.'),
});

const PredictProductDemandOutputSchema = z.array(PredictedDemandItemSchema).describe('An array of predicted demand for each product.');

export type PredictProductDemandOutput = z.infer<typeof PredictProductDemandOutputSchema>;

export async function predictProductDemand(input: PredictProductDemandInput): Promise<PredictProductDemandOutput> {
  return predictProductDemandFlow(input);
}

const predictProductDemandPrompt = ai.definePrompt({
  name: 'predictProductDemandPrompt',
  input: {
    schema: PredictProductDemandInputSchema,
  },
  output: {
    schema: PredictProductDemandOutputSchema,
  },
  prompt: `You are an expert supply chain analyst. Given the historical order data and market trends below, predict the demand for each product in the next period. Provide a confidence level for each prediction and explain your reasoning.

Historical Order Data: {{{historicalOrders}}}
Market Trends: {{{marketTrends}}}

Output the prediction in JSON format:
`,
});

const predictProductDemandFlow = ai.defineFlow(
  {
    name: 'predictProductDemandFlow',
    inputSchema: PredictProductDemandInputSchema,
    outputSchema: PredictProductDemandOutputSchema,
  },
  async input => {
    try {
      const parsedHistoricalOrders = JSON.parse(input.historicalOrders);
      const parsedMarketTrends = JSON.parse(input.marketTrends);

      if (!Array.isArray(parsedHistoricalOrders)) {
        throw new Error('Historical order data must be a JSON array.');
      }

      if (typeof parsedMarketTrends !== 'object' || parsedMarketTrends === null) {
        throw new Error('Market trends data must be a JSON object.');
      }

      // No external tool use is required
      const {output} = await predictProductDemandPrompt(input);
      return output!;
    } catch (error: any) {
      console.error('Error processing data or calling prompt:', error);
      throw new Error(`Failed to predict product demand: ${error.message}`);
    }
  }
);
