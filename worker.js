// The portfolio is static: the Worker hands requests to the asset binding and
// keeps the old coursework address moving to its new name. Services, the blog
// and reader accounts live in the separate personal page.

const REDIRECTS = new Map([
  ["/home", "/portfolio"],
  ["/home/", "/portfolio"],
  ["/school", "/education"],
  ["/school/", "/education"],
]);

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const target = REDIRECTS.get(pathname);
    if (target) return Response.redirect(new URL(target, request.url), 301);
    return env.ASSETS.fetch(request);
  },
};
