# Portfolio website — Paolo Francesco Scaramuzzino

Static version of the site (Version 2 from the canvas), ready for GitHub Pages.

- `index.html`: Home
- `cern.html`: CERN experience
- `phd.html`: PhD experience
- `assets/img`, `assets/video`: pictures and videos (all under 10 MB)
- `assets/js`: the small script that runs the interactive parts (challenges, gallery, email)
  and morphdom (MIT licence, see `morphdom.LICENSE.txt`)
- `.nojekyll`: tells GitHub Pages to publish the files exactly as they are

## Publish on GitHub Pages (first time)

1. On github.com create a **public** repository named `<username>.github.io`
   (with no README, so it starts empty).
2. In a terminal:

   ```
   cd D:\CERN\portfolio-site
   git init
   git add .
   git commit -m "Portfolio website"
   git branch -M main
   git remote add origin https://github.com/<username>/<username>.github.io.git
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   branch `main`, folder `/ (root)`, **Save**.
4. After a minute or two the site is at `https://<username>.github.io`.

## Update the site

Replace the changed files, then:

```
git add .
git commit -m "Update"
git push
```

## Preview locally

```
cd D:\CERN\portfolio-site
python -m http.server 8000
```

then open http://localhost:8000 in the browser.
