# Toby's blog

Live site: [blog.tobyclh.com](https://blog.tobyclh.com) · [Pages CMS editor](https://app.pagescms.org/github/tobyclh/blog/main/collection/posts)

Personal blog built with Astro and hosted on GitHub Pages. Cloudflare serves DNS for the public hostname. Pages CMS edits the Markdown articles and saves them to `main`. GitHub Actions rebuilds and deploys after each push.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321).

```sh
npm run build
npm run preview
```

## Publish with Pages CMS

1. Open [Posts in Pages CMS](https://app.pagescms.org/github/tobyclh/blog/main/collection/posts) and sign in with GitHub.
2. Create a post with a title, date, summary, and article.
3. Leave **Draft** on while writing. Turn it off and save to publish.

Posts live in `src/content/posts/`. The Markdown filename is the URL slug. Images go in `public/uploads/` and are referenced as `/uploads/example.png`.

## Hosting

GitHub Pages publishes this repository. The custom domain is `blog.tobyclh.com`. Cloudflare has a CNAME from `blog` to `tobyclh.github.io`.
