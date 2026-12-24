import { robotsTxt } from '@/features/discovery/discovery-files';

export function GET() {
	return new Response(robotsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
