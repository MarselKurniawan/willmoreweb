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

- Keep the Willmore marketing site as separate SEO-friendly TanStack routes sharing one site shell; each page needs unique metadata because every offering must be independently discoverable.
- Keep business facts in `src/lib/site-content.ts`; this prevents unsupported contact, pricing, and testimonial claims from entering page copy.
- Keep sitewide analytics scripts and their noscript fallbacks in the root document shell so all content routes share one installation.
- Keep SEO article groups in typed content modules consumed by the existing article routes; reuse category specifications from site-content to avoid divergent product facts.
- Store article posting times as explicit ISO timestamps and sort dated articles newest-first; undated legacy articles remain labeled unknown to avoid fabricating publishing history.
- Import the user-selected homepage JPG and transparent logo PNG directly; preserve alpha and symbol pixels when recoloring logo lettering.
- Keep the interactive homepage room banner in a dedicated component with stable photo-coordinate IDs, separate door-frame/leaf assets, measured doorway-centered entry animation, and motion-reduction support so reordering never misaligns transitions.
- Keep Clearance Lite-inspired full-bleed page heroes and the reusable editorial ticker in shared components/styles; preserve the homepage room banner's composition and interactions.
- Keep appointment requests on a dedicated `/janji-temu` page; validate the form in the browser and open an encoded WhatsApp draft so visitors confirm delivery themselves.
- Keep appointment-hour facts in shared site content and enforce date-aware time choices through one tested schedule helper so the form and submission rules stay aligned.
- Keep the shoppable catalog in the existing products route, with typed gallery/finish data in shared site content and a client-side cart that submits validated order details as a WhatsApp draft; the storefront has no payment backend.
