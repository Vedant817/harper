import notice from '../../../../../NOTICE?raw';

export const prerender = true;
export const GET = () =>
	new Response(notice, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
