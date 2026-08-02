/*
 * Everbloom blog — reads posts from the Meridian public blog API.
 *
 *   list:   GET {blogApi}
 *   single: GET {blogApi}?slug=…      (blog.html?post=slug)
 *
 * Post bodies arrive as Tiptap JSON, which renderDoc() turns into HTML. Text
 * is escaped on the way in, so post content can never inject markup.
 */
(function () {
  var cfg = window.MERIDIAN_CONFIG || {};
  var $ = function (id) {
    return document.getElementById(id);
  };

  function show(el, on) {
    if (el) el.hidden = !on;
  }
  function fail(message) {
    show($("state-loading"), false);
    var el = $("state-error");
    el.textContent = message;
    show(el, true);
  }

  /* ------------------------------------------------ Tiptap JSON → HTML --- */

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Only http(s) and mailto links survive — blocks javascript: URLs.
  function safeHref(href) {
    return /^(https?:|mailto:|\/|#)/i.test(String(href || "")) ? escapeHtml(href) : "#";
  }

  function renderMarks(text, marks) {
    var html = escapeHtml(text);
    (marks || []).forEach(function (mark) {
      switch (mark.type) {
        case "bold":
          html = "<strong>" + html + "</strong>";
          break;
        case "italic":
          html = "<em>" + html + "</em>";
          break;
        case "code":
          html = "<code>" + html + "</code>";
          break;
        case "strike":
          html = "<s>" + html + "</s>";
          break;
        case "link":
          html =
            '<a href="' +
            safeHref(mark.attrs && mark.attrs.href) +
            '" rel="nofollow noopener" target="_blank">' +
            html +
            "</a>";
          break;
      }
    });
    return html;
  }

  function renderNodes(nodes) {
    return (nodes || []).map(renderNode).join("");
  }

  function renderNode(node) {
    if (!node) return "";
    switch (node.type) {
      case "doc":
        return renderNodes(node.content);
      case "paragraph":
        return "<p>" + renderNodes(node.content) + "</p>";
      case "text":
        return renderMarks(node.text, node.marks);
      case "heading": {
        var level = (node.attrs && node.attrs.level) || 2;
        if (level < 2) level = 2; // page already has an h1
        return "<h" + level + ">" + renderNodes(node.content) + "</h" + level + ">";
      }
      case "bulletList":
        return "<ul>" + renderNodes(node.content) + "</ul>";
      case "orderedList":
        return "<ol>" + renderNodes(node.content) + "</ol>";
      case "listItem":
        return "<li>" + renderNodes(node.content) + "</li>";
      case "blockquote":
        return "<blockquote>" + renderNodes(node.content) + "</blockquote>";
      case "codeBlock":
        return "<pre><code>" + renderNodes(node.content) + "</code></pre>";
      case "horizontalRule":
        return "<hr />";
      case "hardBreak":
        return "<br />";
      case "image":
        return (
          '<img src="' +
          safeHref(node.attrs && node.attrs.src) +
          '" alt="' +
          escapeHtml((node.attrs && node.attrs.alt) || "") +
          '" />'
        );
      default:
        // Unknown node: render its children rather than dropping content.
        return renderNodes(node.content);
    }
  }

  /* ------------------------------------------------------------ helpers -- */

  function formatDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function byline(post) {
    var bits = [];
    if (post.author_name) bits.push("By " + post.author_name);
    if (post.published_at) bits.push(formatDate(post.published_at));
    return bits.join(" · ");
  }

  /* -------------------------------------------------------------- views -- */

  function renderList(posts) {
    show($("state-loading"), false);
    if (!posts.length) {
      show($("state-empty"), true);
      return;
    }
    var list = $("post-list");
    list.innerHTML = posts
      .map(function (post) {
        return (
          '<a class="post-card" href="blog.html?post=' +
          encodeURIComponent(post.slug) +
          '">' +
          "<h2>" +
          escapeHtml(post.title || "Untitled") +
          "</h2>" +
          (post.excerpt ? "<p>" + escapeHtml(post.excerpt) + "</p>" : "") +
          '<span class="post-card-meta">' +
          escapeHtml(byline(post)) +
          "</span>" +
          "</a>"
        );
      })
      .join("");
    show(list, true);
  }

  function renderPost(post, seo) {
    show($("state-loading"), false);
    document.title = (seo && seo.meta_title) || post.title + " — Everbloom";

    var description = (seo && seo.meta_description) || post.excerpt;
    if (description) {
      var metaTag = document.querySelector('meta[name="description"]');
      if (metaTag) metaTag.setAttribute("content", description);
    }
    if (seo && seo.noindex) {
      var robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex";
      document.head.appendChild(robots);
    }

    // The list header is redundant once we're reading one post.
    show($("page-title").parentElement, false);

    $("post-title").textContent = post.title || "Untitled";
    $("post-meta").textContent = byline(post);
    $("post-body").innerHTML = renderNode(post.content);
    show($("post-view"), true);
  }

  /* --------------------------------------------------------------- boot -- */

  if (!cfg.blogApi) {
    fail("Blog is not connected yet — set blogApi in config.js.");
    return;
  }

  var slug = new URLSearchParams(window.location.search).get("post");
  var url = slug ? cfg.blogApi + "?slug=" + encodeURIComponent(slug) : cfg.blogApi;

  fetch(url)
    .then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    })
    .then(function (result) {
      if (!result.ok || !result.data.ok) {
        fail(
          result.status === 404 && slug
            ? "That post doesn't exist (or hasn't been published yet)."
            : (result.data && result.data.error) || "Couldn't load the blog."
        );
        return;
      }
      if (slug) renderPost(result.data.post, result.data.seo);
      else renderList(result.data.posts || []);
    })
    .catch(function () {
      fail("Couldn't reach the blog service. Please try again shortly.");
    });
})();
