// Keeps the build config file from being served as a page.
export const onRequest = () => new Response('Not found', { status: 404 });
