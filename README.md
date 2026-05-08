## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Blog asset workflow

Blog images live in `Content/assets`. That folder is the source of truth and is committed to Git.

Build and dev automatically sync `Content/assets` into `public/assets`, which is the runtime copy served by the app.

When adding a new blog image:

1. Add the file to `Content/assets`.
2. Reference it from the markdown article.
3. Run `git status` and confirm the image appears as a tracked change.
4. Run `npm run build` before pushing.

The `validate:assets` step runs before build/dev/start and fails fast if any blog post references an `/assets/...` image that does not exist in `Content/assets`.
