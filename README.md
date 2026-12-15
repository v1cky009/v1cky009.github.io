# Vivekanand: personal website

A plain HTML, CSS and JavaScript site. There's **no build step and nothing to install**: what's in this folder is exactly what goes online. It's ready for free hosting on **GitHub Pages**.

## What's where

| To change… | Edit |
|---|---|
| Home page (intro, featured projects, "Now" box) | `index.html` |
| About page (bio, experience, skills, highlights) | `about.html` |
| Projects page | `projects.html` |
| Contact page and email address | `contact.html` (the email is in `data-user` + `data-domain`) |
| Blog posts | `blog/posts/` + `blog/posts.js`. See **[WRITING-A-POST.md](WRITING-A-POST.md)** |
| Colours, fonts and spacing | `assets/css/style.css` (colour variables are at the top) |
| Your photo | replace `assets/img/headshot.jpg` (portrait, about 640×800) |

**Header and footer:** each page has its own copy of the header and footer. If you add a menu item or change a footer link, change it in every `.html` file. An editor's "Find in files / Replace in files" does this in one go.

**Adding a project:** in `projects.html`, copy one `<article class="card project-card">…</article>` block and edit it. There's a comment above each card that shows how to add **Code** and **Live demo** links. Add the project to the home page in `index.html` too if you want it featured.

> ✏️ **Make it yours:** the bio, the home page intro and the "Now" box were drafted from your resume. Read them over and rewrite anything that doesn't sound like you.

**Privacy:** the site shows your email, LinkedIn and GitHub, but not your phone number. Keep the resume PDF out of this folder, because it contains your phone number.

## Preview on your computer

Most pages open fine with a double-click. The **blog** needs a tiny local server, because browsers don't let a page read other files when it's opened straight from disk. Python is already installed, so in PowerShell, from this `website` folder, run:

```powershell
python -m http.server 8000
```

Open http://localhost:8000. Press `Ctrl+C` in PowerShell to stop the server.

## Put it online with GitHub Pages (free)

1. On GitHub, create a **new public repository** named exactly **`v1cky009.github.io`**. Don't add a README.
2. In PowerShell, from this `website` folder:

   ```powershell
   git init
   git add .
   git commit -m "First version of my site"
   git branch -M main
   git remote add origin https://github.com/v1cky009/v1cky009.github.io.git
   git push -u origin main
   ```

3. On GitHub, open the repo and go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the site is live at **https://v1cky009.github.io**.

From then on, publishing is just `git add .`, `git commit -m "..."` and `git push`.

The empty `.nojekyll` file tells GitHub to serve the files exactly as they are, without running its own site builder.

### Optional: your own domain

Buy a domain, then in **Settings → Pages → Custom domain** enter it and follow GitHub's DNS instructions. Then update the `https://v1cky009.github.io` addresses in the `<head>` of each page (`canonical` and `og:image`) and in `sitemap.xml`.

## How the contact form works

There's no server. When a visitor presses **Open in my email app**, the page builds a `mailto:` link with their name, email, subject and message filled in, and their own email app opens, ready to send. If they don't have an email app set up, the page shows your address with a Copy button.

## Good to know

Blog posts are loaded by JavaScript in the visitor's browser. This keeps posting simple, but search engines may index posts less fully than regular HTML pages. For a personal blog this is usually fine.
