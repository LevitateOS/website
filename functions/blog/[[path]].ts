// Serves the hosted blog under levitateos.org/blog: the path after /blog and the query go to the blog at cmsfor.app.

interface Context {
	request: Request
}

export async function onRequest(context: Context): Promise<Response> {
	const url = new URL(context.request.url)
	const rest = url.pathname.replace(/^\/blog/, "")
	return fetch(new Request(`https://cmsfor.app/h/site_be918336a5a3812bd1de${rest}${url.search}`, context.request))
}
