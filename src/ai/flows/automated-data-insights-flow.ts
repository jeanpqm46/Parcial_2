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
  totalFollowUpCases: z.number().describe('The total number of cases requiring follow-up.'),
  totalHospitalizations: z.number().describe('The total number of hospitalizations.'),
  totalLabExams: z.number().describe('The total number of laboratory exams performed.'),
  totalImageExams: z.number().describe('The total number of imaging exams performed.'),
  attentionsByMonth: z.record(z.string(), z.number()).describe('Distribution of attentions by month (e.g., {"Enero": 120, "Febrero": 150}).'),
  attentionsByQuarter: z.record(z.string(), z.number()).describe('Distribution of attentions by quarter (e.g., {"Q1": 300, "Q2": 250}).'),
  attentionsBySpecialty: z.record(z.string(), z.number()).describe('Distribution of attentions by medical specialty (e.g., {"Cardiología": 80, "Pediatría": 100}).'),
  appointmentStatusDistribution: z.record(z.string(), z.number()).describe('Distribution of appointment statuses (e.g., {"Completada": 90, "Cancelada": 10}).'),
  invoicingByMonth: z.record(z.string(), z.number()).describe('Total invoicing by month (e.g., {"Enero": 15000, "Febrero": 18000}).'),
  averageWaitDaysBySpecialty: z.record(z.string(), z.number()).describe('Average wait days by medical specialty (e.g., {"Cardiología": 5, "Pediatría": 3}).'),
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
  prompt: `You are an expert data analyst specialized in clinical data. Your task is to provide a concise and actionable interpretation of the provided clinical dataset. Focus on identifying key trends, anomalies, and offering clear insights.

Here is the clinical data:

Applied Filters: {{{JSON.stringify appliedFilters}}}
Total Records: {{{totalRecords}}}
Total Invoiced: {{{totalInvoiced}}}
Average Wait Days: {{{averageWaitDays}}}
Average Attention Duration: {{{averageAttentionDuration}}} minutes
Total Follow-Up Cases: {{{totalFollowUpCases}}}
Total Hospitalizations: {{{totalHospitalizations}}}
Total Lab Exams: {{{totalLabExams}}}
Total Image Exams: {{{totalImageExams}}}

Attentions by Month: {{{JSON.stringify attentionsByMonth}}}
Attentions by Quarter: {{{JSON.stringify attentionsByQuarter}}}
Attentions by Specialty: {{{JSON.stringify attentionsBySpecialty}}}
Appointment Status Distribution: {{{JSON.stringify appointmentStatusDistribution}}}
Invoicing by Month: {{{JSON.stringify invoicingByMonth}}}
Average Wait Days by Specialty: {{{JSON.stringify averageWaitDaysBySpecialty}}}

Provide a summary that includes:
1.  **Overall Summary**: Briefly describe the key figures (total records, total invoiced).
2.  **Key Trends**: Identify patterns in monthly/quarterly attentions, invoicing, and popular specialties. For example, mention the month with the highest attentions or invoicing, or the most demanded specialty.
3.  **Operational Insights**: Comment on average wait times, attention duration, and follow-up/hospitalization rates. Highlight any specialties with unusually high or low wait times.
4.  **Actionable Recommendations**: Suggest potential areas for improvement or further investigation based on the data.

Ensure the summary is clear, concise, and directly addresses the data provided. If there are any applied filters, mention how they might influence the interpretation.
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
