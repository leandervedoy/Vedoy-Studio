# Vedoy Document CSS — Vedoy Clear module proposal

An additive, scoped CSS module for long-form news, editorial content, source lists, tables, figures, and syntax-highlighted code blocks. This is a *source module* in Vedoy Studio pending verified access to the actual Vedoy Clear framework repository; it is not claimed to be deployed on css.vedoystudio.no.

## Integration

Import `packages/vedoy-document-css/document.css` in the host Next.js project, or bundle the CSS with the app. All article markup lives inside an `article.vd-document` element; optionally constrain the inner content with `.vd-document__body`. Use `data-theme="light"` or `data-theme="dark"` to override the automatic dark-mode preference.

```html
<article class="vd-document" data-theme="light">
  <div class="vd-document__body">
    <p class="vd-document__kicker">VeDo / Teknologi</p>
    <h1>Shopify endrer appkrav</h1>
    <p class="vd-document__byline">Av Eiolf-Leander Haugsnes Vedøy</p>
    <p class="vd-document__lead">Dette må utviklerne vite.</p>
    <figure>
      <img src="/licensed-images/shopify-article.webp" alt="Utvikler som arbeider ved en datamaskin">
      <figcaption>Fotograf og kilde må registreres.</figcaption>
    </figure>
    <section class="vd-code-block" aria-label="TOML-eksempel">
      <div class="vd-code-block__header"><span>TOML · shopify.app.toml</span><button class="vd-code-block__copy" type="button">Kopier</button></div>
      <pre><code class="language-toml">[network_access]
allowed_sources = ["https://api.example.com"]</code></pre>
    </section>
  </div>
</article>
```

The Copy button must be wired to a real action in the host (for example React `navigator.clipboard.writeText` on click); CSS itself cannot copy text. **Do not render untrusted raw HTML**: escape code and sanitize article HTML in the rendering layer. Use Shiki server-side on trusted code strings for syntax highlighting; Shiki is not bundled by this CSS-only package. Default mobile behavior is horizontal code scrolling rather than truncation.

## Editorial integration

VeDo article source: `projects/vedo/articles/shopify-sikkerhetskrav-desember-2026.md`. Markdown fenced code blocks are rendered as `pre > code`, optionally augmented with the `.vd-code-block` header. Editorial image slots require provenance, licensing confirmation and accessible alt text before publication. No external images are copied into the repository without authorization.

## Accessibility and QA gates

- Check WCAG contrast and keyboard focus in both themes.
- Ensure the article is usable without client JavaScript.
- Test narrow mobile screens (320px), code scrolling, and long URLs.
- Verify PDF/A4 print, page breaks, and that images include informative alt text.
- Run the host typecheck/build and a visual QA pass before merging and deployment.
