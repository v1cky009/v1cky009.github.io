# How to write a new blog post

Posts are plain-text **Markdown** files. You don't write any HTML: the site reads each file and shows it as a styled page, and adds it to the Blog page and the home page.

There are **two steps**: add the file, then add one line to the list.

## 1. Create the post file

1. Make a copy of `blog/posts/TEMPLATE.md` in the same folder.
2. Rename it using this pattern:

   ```
   YEAR-MONTH-DAY-a-short-title.md
   ```

   For example, `2027-01-20-what-i-learned-building-universa.md`.

   - The **date** at the start is the post's date. Posts are sorted by it, newest first.
   - Use lowercase letters, numbers and dashes only. No spaces.

3. Edit the top section (between the two `---` lines):

   ```yaml
   ---
   title: "What I learned building UniVersa"
   description: One sentence shown under the title and in the blog list.
   tags: [flutter, project]
   ---
   ```

4. Write your post below the second `---`.

## 2. Add it to the list

Open `blog/posts.js` and add the file name on a new line, in quotes, followed by a comma:

```js
window.BLOG_POSTS = [
  "2026-12-15-hello-world.md",
  "2027-01-20-what-i-learned-building-universa.md",
];
```

That's it. The post appears on the Blog page and on the home page under "Latest writing".

**To hide a post**, delete its line from `posts.js` or put `//` in front of it. The file can stay where it is.

## Markdown cheat sheet

| You type | You get |
|---|---|
| `## Heading` | A section heading |
| `**bold**` / `*italic*` | **bold** / *italic* |
| `[text](https://link.com)` | a link |
| `- item` | a bullet list |
| `1. item` | a numbered list |
| `> quote` | a quote block |
| `` `code` `` | inline code |
| three backticks on their own line, before and after | a code block |
| `---` on its own line | a divider |
| `![description](images/pic.png)` | an image |

**Images:** put them in a `blog/images/` folder (create it the first time) and link them as `images/your-file.png`. Keep each image under about 300 KB if you can.

**Links to other pages on your site** start with `../`. For example, `[contact me](../contact.html)` or `[my projects](../projects.html)`.

## Preview before publishing

Start the preview server (see `README.md`), then open http://localhost:8000/blog/. Save the file and refresh the page to see your changes.

## Publish

Commit and push to GitHub (see `README.md`). The site updates within a minute or two.
