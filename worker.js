const REDIRECTS = new Map([
  ["/portfolio", "/"],
  ["/portfolio/", "/"],
  ["/home", "/"],
  ["/home/", "/"],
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
