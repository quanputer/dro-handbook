import routes from "./deploy/routes.json";

const aliases = new Set(routes.aliases);
const canonical = new Map();
for (const page of routes.pages) {
  for (const lang of ["en", "zh"]) {
    const { file, path } = page[lang];
    canonical.set("/" + file, path);
    if (path !== "/") canonical.set(path + "/", path);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (aliases.has(url.hostname) && ["GET", "HEAD"].includes(request.method)) {
      const target = new URL(routes.site);
      target.pathname = canonical.get(url.pathname) ?? url.pathname;
      target.search = url.search;
      return Response.redirect(target.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};

