/*
  Blog engine: reads the Markdown files listed in blog/posts.js and
  turns them into the post list and the post pages. No build step needed.
*/
(function () {
  'use strict';

  var FILES = (window.BLOG_POSTS || []).filter(Boolean);
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- Helpers ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function slugOf(file) { return file.replace(/\.md$/i, ''); }
  function dateOf(slug) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(slug);
    return m ? { y: +m[1], m: +m[2], d: +m[3], iso: m[0] } : null;
  }
  function fmtDate(dt, long) {
    if (!dt) return '';
    return (long ? MONTHS_LONG : MONTHS)[dt.m - 1] + ' ' + dt.d + ', ' + dt.y;
  }
  function readingTime(text) {
    var words = text.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200)) + ' min read';
  }

  /* ---------- Front matter (the --- block at the top) ---------- */
  function parsePost(raw) {
    raw = raw.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var meta = {}, body = raw;
    var m = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
    if (m) {
      body = raw.slice(m[0].length);
      m[1].split('\n').forEach(function (line) {
        if (/^\s*#/.test(line)) return;
        var kv = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
        if (!kv) return;
        var v = kv[2].trim();
        if (/^\[.*\]$/.test(v)) {
          v = v.slice(1, -1).split(',').map(function (x) { return x.trim().replace(/^["']|["']$/g, ''); }).filter(Boolean);
        } else {
          v = v.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
        }
        meta[kv[1]] = v;
      });
    }
    return { meta: meta, body: body };
  }

  /* ---------- Markdown → HTML ----------
     Supports: # headings, paragraphs, **bold**, *italic*, `code`,
     ```code blocks```, [links](url), ![images](url), > quotes,
     - and 1. lists, --- dividers and | tables |.               */
  function safeUrl(u) {
    u = u.trim();
    return /^(https?:|mailto:|#|\.{0,2}\/|[\w-]+(\.|\/|$))/i.test(u) && !/^\s*javascript:/i.test(u) ? u : '#';
  }

  function inline(text) {
    var codes = [];
    text = text.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    text = esc(text);
    text = text
      .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;(.*?)&quot;)?\)/g, function (_, alt, url, title) {
        return '<img src="' + safeUrl(url) + '" alt="' + alt + '" loading="lazy"' + (title ? ' title="' + title + '"' : '') + '>';
      })
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
        var u = safeUrl(url);
        var ext = /^https?:/i.test(u) ? ' rel="noopener"' : '';
        return '<a href="' + u + '"' + ext + '>' + label + '</a>';
      })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_]+)__/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
      .replace(/(^|[^_\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
    return text.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + esc(codes[+i]) + '</code>'; });
  }

  function markdown(src) {
    var lines = src.replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0;

    function isBlockStart(l) {
      return /^(#{1,6})\s/.test(l) || /^```/.test(l) || /^>\s?/.test(l) ||
        /^\s*([-*+]|\d+\.)\s+/.test(l) || /^(\*\s*){3,}$|^(-\s*){3,}$/.test(l.trim()) || /^\|/.test(l);
    }

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      // Fenced code block
      var fence = /^```\s*([\w+#.-]*)/.exec(line);
      if (fence) {
        var code = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i++; }
        i++;
        out.push('<pre><code' + (fence[1] ? ' class="language-' + esc(fence[1]) + '"' : '') + '>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }

      // Heading
      var h = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line);
      if (h) {
        var level = Math.max(2, h[1].length); // the page already has the <h1>
        var id = h[2].toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
        out.push('<h' + level + ' id="' + id + '">' + inline(h[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      // Divider
      if (/^(\*\s*){3,}$|^(-\s*){3,}$|^(_\s*){3,}$/.test(line.trim())) { out.push('<hr>'); i++; continue; }

      // Quote
      if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + markdown(q.join('\n')) + '</blockquote>');
        continue;
      }

      // Lists
      var listMatch = /^\s*([-*+]|\d+\.)\s+/.exec(line);
      if (listMatch) {
        var ordered = /\d/.test(listMatch[1]);
        var items = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          var item = lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '');
          i++;
          // continuation lines (indented, not a new item)
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
            item += ' ' + lines[i].trim(); i++;
          }
          items.push('<li>' + inline(item) + '</li>');
        }
        out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>'));
        continue;
      }

      // Table
      if (/^\|/.test(line) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
        var cells = function (l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var head = cells(line);
        i += 2;
        var rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
        out.push('<table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rows.map(function (r) {
            return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table>');
        continue;
      }

      // Paragraph
      var para = [];
      while (i < lines.length && lines[i].trim() && !(para.length && isBlockStart(lines[i]))) {
        para.push(lines[i].trim()); i++;
      }
      out.push('<p>' + inline(para.join(' ')) + '</p>');
    }
    return out.join('\n');
  }
  window.renderMarkdown = markdown; // handy for testing

  /* ---------- Loading posts ---------- */
  function sortedFiles() {
    return FILES.slice().sort().reverse(); // file names start with the date
  }

  function loadPost(base, file) {
    return fetch(base + 'posts/' + file, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(file + ': ' + r.status);
      return r.text();
    }).then(function (raw) {
      var p = parsePost(raw);
      var slug = slugOf(file);
      return { slug: slug, file: file, date: dateOf(slug), meta: p.meta, body: p.body };
    });
  }

  function loadError(el) {
    var local = location.protocol === 'file:';
    el.innerHTML = '<p class="empty">' + (local
      ? 'Posts can’t load when the page is opened straight from a file. Start the preview server (see README.md) and open http://localhost:8000.'
      : 'Posts couldn’t be loaded right now. Please try again in a moment.') + '</p>';
  }

  /* ---------- Post list (blog page + home page) ---------- */
  document.querySelectorAll('[data-post-list]').forEach(function (el) {
    var base = el.getAttribute('data-base') || '';
    var limit = parseInt(el.getAttribute('data-limit'), 10) || Infinity;
    var files = sortedFiles().slice(0, limit);

    if (!files.length) { el.innerHTML = '<p class="empty">No posts yet. The first one is on its way.</p>'; return; }

    Promise.all(files.map(function (f) {
      return loadPost(base, f).catch(function (e) { console.warn(e); return null; });
    })).then(function (posts) {
      posts = posts.filter(Boolean);
      if (!posts.length) return loadError(el);
      el.innerHTML = '<ul class="post-list">' + posts.map(function (p) {
        return '<li class="post-item"><a class="post-link" href="' + base + 'post.html?p=' + encodeURIComponent(p.slug) + '">' +
          '<span class="post-meta mono"><time datetime="' + (p.date ? p.date.iso : '') + '">' + fmtDate(p.date) + '</time> · ' + readingTime(p.body) + '</span>' +
          '<span class="post-title">' + esc(p.meta.title || p.slug) + '</span>' +
          (p.meta.description ? '<span class="post-excerpt">' + esc(p.meta.description) + '</span>' : '') +
          '</a></li>';
      }).join('') + '</ul>';
    });
  });

  /* ---------- Single post page ---------- */
  var article = document.querySelector('[data-post]');
  if (article) {
    var slug = new URLSearchParams(location.search).get('p') || '';
    var all = sortedFiles();
    var idx = all.indexOf(slug + '.md');
    var $ = function (sel) { return article.querySelector(sel); };

    var notFound = function () {
      document.title = 'Post not found · Vivekanand';
      $('[data-post-title]').textContent = 'Post not found';
      $('[data-post-body]').innerHTML = '<p>This post doesn’t exist or has been moved. <a href="./">See all posts</a>.</p>';
      article.querySelector('.post-footer').hidden = true;
    };

    if (idx === -1) { notFound(); return; }

    loadPost('', all[idx]).then(function (p) {
      var title = p.meta.title || p.slug;
      document.title = title + ' · Vivekanand';
      var md = document.querySelector('meta[name="description"]');
      if (md && p.meta.description) md.setAttribute('content', p.meta.description);

      $('[data-post-title]').textContent = title;
      if (p.meta.description) { var d = $('[data-post-description]'); d.textContent = p.meta.description; d.hidden = false; }
      $('[data-post-meta]').innerHTML = '<time datetime="' + (p.date ? p.date.iso : '') + '">' + fmtDate(p.date, true) + '</time> · ' + readingTime(p.body);
      var tags = Array.isArray(p.meta.tags) ? p.meta.tags : (p.meta.tags ? [p.meta.tags] : []);
      $('[data-post-tags]').innerHTML = tags.map(function (t) { return '<li class="tag">' + esc(t) + '</li>'; }).join('');
      $('[data-post-body]').innerHTML = markdown(p.body);

      // Older / newer links
      var nav = $('[data-post-nav]');
      var older = all[idx + 1], newer = all[idx - 1];
      Promise.all([older, newer].map(function (f) { return f ? loadPost('', f).catch(function () { return null; }) : null; }))
        .then(function (pair) {
          var html = pair[0]
            ? '<a href="post.html?p=' + encodeURIComponent(pair[0].slug) + '"><span class="mono">← Older</span>' + esc(pair[0].meta.title || pair[0].slug) + '</a>'
            : '<span></span>';
          if (pair[1]) html += '<a class="next" href="post.html?p=' + encodeURIComponent(pair[1].slug) + '"><span class="mono">Newer →</span>' + esc(pair[1].meta.title || pair[1].slug) + '</a>';
          nav.innerHTML = html;
        });
    }).catch(function (e) {
      console.warn(e);
      if (location.protocol === 'file:') loadError($('[data-post-body]'));
      else notFound();
    });
  }
})();
