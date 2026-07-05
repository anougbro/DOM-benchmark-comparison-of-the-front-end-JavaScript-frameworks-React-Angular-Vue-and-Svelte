# Publishing this project to GitHub

This folder is a ready-to-commit repository. To submit the required GitHub
link:

```bash
cd todo-benchmark
git init
git add .
git commit -m "Add React, Angular, Vue, and Svelte to-do benchmark apps"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then submit the repository URL:
`https://github.com/<your-username>/<repo-name>`

## Before you push, make sure to

1. Run `npm install` inside each of `react-todo/`, `vue-todo/`,
   `svelte-todo/`, and `angular-todo/` at least once locally to confirm they
   still build (`npm run build`), especially if you've modified any code.
2. Actually run the benchmark steps in the root `README.md` and replace the
   placeholder numbers in `BENCHMARK_RESULTS.md` with your own measured
   results — the pre-filled table is illustrative only.
3. Update `REFLECTION.md` if your own measured results tell a different
   story than the illustrative one (e.g. if your machine/browser shows a
   different ranking — that's a valid and interesting finding to report).
4. Do not commit `node_modules/` or `dist/` — the included `.gitignore`
   already excludes them.
