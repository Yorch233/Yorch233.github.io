import { sitemapXml } from '@/features/discovery/discovery-files';

export function GET() {
	return new Response(sitemapXml(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
