<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep product presentation imagery selected in the catalog detail dialog rather than replacing the shared product photo; one product may have several package sizes and only the matching presentation should show its specific bottle.
- The public custom domain is served by GitHub Pages via `.github/workflows/deploy-pages.yml`; it copies Lovable-hosted `*.asset.json` files into the static build with `scripts/copy-lovable-assets.mjs`, because `/__l5e/` asset URLs only resolve on Lovable hosting.
- `public/sw.js` is a kill-switch that unregisters the legacy site's service worker and clears its caches; keep it so returning visitors stop seeing the old cached site.
- Preserve product detail state while the cart or its gallery is open; dismissing the overlay restores the previous view without route navigation or close-time focus scrolling.
- Render photo-only entries from `src/data/catalogo-fotos.ts` in the same catalog grid and category filters as priced products; keep them outside commercial catalog data so missing prices cannot become zero-price purchases.
- Admin-created products are `product_overrides` rows with `es_nuevo = true` (plus categoria/marca) and are appended by `aplicarAjustes`, so checkout prices them the same way as edited ones.
- Admin edits (name, Spanish description, prices, photo, hidden) live in `product_overrides` and are merged over the static catalog by `aplicarAjustes` in `src/lib/ajustes.ts`, both on the page and in checkout, so the server always charges the edited price. Admin role comes from `user_roles` (auto-granted to admin@xuumiel.com on signup); photos sit in the private `product-images` bucket and are served via `/api/public/foto/*` because public buckets are blocked in this workspace.
- Refresh catalog overrides on mount, window focus, and periodically while visible so an already-open catalog reflects edits saved in another tab.
- Public catalog reads return only visible overrides plus identifier-only `catalog_hidden_ids` tombstones; use both in the catalog and checkout so hidden metadata stays private without restoring hidden static products.
- Read daily visit history through the statistics server function only after verifying the access code on every request; browser storage is a convenience, never authorization.
- Keep hero video visibility in React state and preserve a static fallback for blocked autoplay or reduced motion; DOM class mutations can be lost on rerenders and autoplay cannot bypass browser restrictions.
