# Vedoy Document CSS — implementation and integration notes

The reusable implementation is in `packages/vedoy-document-css/document.css` plus `syntax.css`.
The compatible React components are `components/document-css/code-block.tsx` and `copy-code-button.tsx`.

## Usage

Import both CSS files in the host route or global layout:

```tsx
import "@/packages/vedoy-document-css/document.css";
import "@/packages/vedoy-document-css/syntax.css";
import { CodeBlock } from "@/components/document-css/code-block";

export default function EditorialExample() {
  return <article className="vd-document" data-theme="light">
    <div className="vd-document__body">
      <h1>Eksempelartikkel</h1>
      <CodeBlock
        language="toml"
        filename="shopify.app.toml"
        code={'[network_access]\nallowed_sources = ["https://api.example.com"]'}
      />
    </div>
  </article>;
}
```

The component renders code through escaped React text nodes, with no `dangerouslySetInnerHTML`. It supports a lightweight built-in tokenizer for TOML, JavaScript, TypeScript, JSON, HTML and CSS. It is **not a full grammar engine**; for production-grade syntax parity with VS Code, integrate Shiki in a server component after adding and testing a version-locked dependency. There is no runtime AI/API expense.

The copy button is a client-side component using Clipboard API, reporting failure when unavailable. For non-JavaScript readers, source code remains visible and selectable. The `pre` element supports keyboard focus and horizontal scrolling on narrow screens.

## Routes and tests

- `/document-css/demo`: legacy document style demo (without separate syntax palette).
- `/document-css/preview`: syntax-colored preview, robots noindex.
- `node --test tests/document-css.test.mjs`: basic static regression checks.

## Gate before calling complete in production

1. Confirm clean Next.js typecheck/build. The existing Vercel preview has previously failed in Next's tracing stage with missing `.next/next-server.js.nft.json`; avoid attributing this to Document CSS without a clean comparison build.
2. Review CSS on 320px and 1440px, light/dark, keyboard focus, print (A4), Chrome/Firefox/Safari.
3. Integrate with the actual Vedoy Clear CSS repository when its source is available; no verified direct change to `css.vedoystudio.no` has occurred.
4. Confirm VeDo renderer and editor workflow before publication of any VeDo article.
