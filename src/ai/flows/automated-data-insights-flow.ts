'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating automated textual interpretations and summaries
 * of clinical data, highlighting key trends, anomalies, and actionable insights based on provided metrics.
 *
 * - generateAutomatedInsights - A function that generates interpretive insights from clinical data.
 * - AutomatedDataInsightsInput - The input type for the generateAutomatedInsights function.
 * - AutomatedDataInsightsOutput - The return type for the generateAutomatedInsights function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AutomatedDataInsightsInputSchema = z.object({
  appliedFilters: z.record(z.string(), z.any()).describe('A dictionary of currently applied filters and their values.'),
  totalRecords: z.number().describe('The total number of records after applying filters.'),
  totalInvoiced: z.number().describe('The total invoiced amount after applying filters.'),
  averageWaitDays: z.number().describe('The average number of days waited for an appointment.'),
  averageAttentionDuration: z.number().describe('The average duration of appointments in minutes.'),
  averageSatisfaction: z.number().describe('The average patient satisfaction score (1-5).'),
  totalFollowUpCases: z.number().describe('The total number of cases requiring follow-up.'),
  totalHospitalizations: z.number().describe('The total number of hospitalizations.'),
  totalLabExams: z.number().describe('The total number of laboratory exams performed.'),
  totalImageExams: z.number().describe('The total number of imaging exams performed.'),
  attentionsByMonth: z.record(z.string(), z.number()).describe('Distribution of attentions by month.'),
  attentionsByQuarter: z.record(z.string(), z.number()).describe('Distribution of attentions by quarter.'),
  attentionsBySpecialty: z.record(z.string(), z.number()).describe('Distribution of attentions by medical specialty.'),
  appointmentStatusDistribution: z.record(z.string(), z.number()).describe('Distribution of appointment statuses.'),
  invoicingByMonth: z.record(z.string(), z.number()).describe('Total invoicing by month.'),
  averageWaitDaysBySpecialty: z.record(z.string(), z.number()).describe('Average wait days by medical specialty.'),
  satisfactionBySpecialty: z.record(z.string(), z.number()).describe('Average satisfaction by medical specialty.'),
});
export type AutomatedDataInsightsInput = z.infer<typeof AutomatedDataInsightsInputSchema>;

const AutomatedDataInsightsOutputSchema = z.object({
  summary: z.string().describe('A comprehensive textual interpretation and summary of the clinical data.'),
});
export type AutomatedDataInsightsOutput = z.infer<typeof AutomatedDataInsightsOutputSchema>;

export async function generateAutomatedInsights(input: AutomatedDataInsightsInput): Promise<AutomatedDataInsightsOutput> {
  return automatedDataInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automatedDataInsightsPrompt',
  input: { schema: AutomatedDataInsightsInputSchema },
  output: { schema: AutomatedDataInsightsOutputSchema },
  prompt: `You are an expert data analyst specialized in clinical data and patient experience. Your task is to provide a concise and actionable interpretation of the provided clinical dataset, with a strong focus on patient satisfaction and operational efficiency.

Here is the clinical data:

Applied Filters: {{{JSON.stringify appliedFilters}}}
Total Records: {{{totalRecords}}}
Total Invoiced: {{{totalInvoiced}}}
Average Wait Days: {{{averageWaitDays}}}
Average Attention Duration: {{{averageAttentionDuration}}} minutes
Average Patient Satisfaction: {{{averageSatisfaction}}} / 5

Attentions by Month: {{{JSON.stringify attentionsByMonth}}}
Attentions by Specialty: {{{JSON.stringify attentionsBySpecialty}}}
Average Wait Days by Specialty: {{{JSON.stringify averageWaitDaysBySpecialty}}}
Satisfaction by Specialty: {{{JSON.stringify satisfactionBySpecialty}}}

Provide a summary that includes:
1.  **Overall Summary**: Briefly describe key figures and the general satisfaction level.
2.  **Patient Experience Trends**: Identify which specialties have the highest and lowest satisfaction scores. Correlate if possible with wait times or duration.
3.  **Operational Insights**: Comment on average wait times vs satisfaction. High wait times usually impact satisfaction; highlight if this trend is visible.
4.  **Actionable Recommendations**: Suggest strategies to improve satisfaction in low-scoring areas or ways to maintain high performance in top areas.

Ensure the summary is clear, professional, and directly addresses the data provided.
`,
});

const automatedDataInsightsFlow = ai.defineFlow(
  {
    name: 'automatedDataInsightsFlow',
    inputSchema: AutomatedDataInsightsInputSchema,
    outputSchema: AutomatedDataInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  },
);
