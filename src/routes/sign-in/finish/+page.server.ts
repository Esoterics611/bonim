import type { PageServerLoad } from './$types';
import { localPath } from '#lib/server/session.ts';
import { webConfig } from '#lib/server/web-config.ts';

export const load: PageServerLoad = ({ url }) => ({ config: webConfig(), next: localPath(url.searchParams.get('next')) });
