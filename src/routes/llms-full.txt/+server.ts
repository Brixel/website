import { llmsFull, llmsResponse } from '#lib/server/llms';

export const prerender = true;

export async function GET(): Promise<Response> {
	return llmsResponse(await llmsFull());
}
