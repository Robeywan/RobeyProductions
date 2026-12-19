# Robey Productions development instructions

These standards apply throughout RobeyProductions.com to all current and future development unless the user explicitly instructs otherwise. Follow the existing editing and image provenance guidance in [README.md](README.md).

## AI accessibility, machine readability, and automated navigation

1. **Use semantic HTML and logical headings.** Use native HTML elements and landmarks for their intended purposes. Give each page a descriptive primary heading and organize its sections with heading levels that reflect the content hierarchy.
2. **Make public educational content discoverable and permanent.** Give each public page, study guide, and historical record a stable URL. Use ordinary `<a href>` links with descriptive text so visitors and automated browsers can reach that content from public navigation, indexes, and related records.
3. **Make essential information available in the initial HTML.** Include the core educational content, navigation, and citations in the HTML response. Keep them readable and reachable with JavaScript disabled and without revealing content through clicks, filters, or interactive views.
4. **Publish accurate Schema.org JSON-LD.** Use relevant Schema.org types and properties where structured data helps describe a page or record. Use stable identifiers and canonical URLs, and validate that the structured data represents the same verified information that readers see.
5. **Automatically maintain XML sitemaps and navigable content indexes.** Generate both from the same public content inventory used to publish the site. Refresh them when public content is added, updated, moved, or retired. Check that every eligible public URL is represented and that index links resolve.
6. **Provide equivalents for maps, charts, and timelines.** Present the same essential public information in text, tables, and a structured public dataset. Link the equivalents directly from the interactive page and preserve source attribution and uncertainty in each form.
7. **Connect people, places, organizations, events, and sources.** Give these entities consistent identifiers and use cross-links that explain their relationships. Support each relationship with evidence and label uncertain connections clearly.
8. **Make navigation operable by browser agents and keyboard users.** Use native links for navigation and native buttons for actions. Give controls descriptive accessible names and programmatically exposed roles and states. Maintain a logical focus order, visible focus, and keyboard operation for menus and other navigation controls.
9. **Make each historical record independently locatable, understandable, verifiable, and citable.** Give it a permanent address and identifier, enough context to stand on its own, and a source citation with an archival reference or durable source link when available. Make gaps, uncertainty, and source access limits clear.
10. **Include automated accessibility and machine-readability tests in future development.** Add or update checks when changing public content or navigation. Cover semantic structure, accessible controls and keyboard paths, essential content with JavaScript disabled, structured data validity, sitemap and index coverage, and record links and citations. Run the relevant checks before publication.

## Preservation and publication safeguards

Preserve the existing visual design, historical accuracy, security protections, and functionality.

Never expose private information, restricted research, or sensitive geographical data. Use only publication-approved information and geographic precision in HTML, JSON-LD, sitemaps, indexes, datasets, downloads, and other public outputs. Apply these safeguards at the source so generated outputs carry only approved material.


<!-- wcag22-aa:start -->
## Mandatory website standard — WCAG 2.2 Level AA

Apply [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) to every existing and future website. Meet every applicable Level A and AA success criterion across full pages, all responsive variations, and complete user journeys. This covers every task affecting new or existing pages, articles, features, data and database views, content imports, templates, components, styles, assets, publications, fixes, redesigns and expansions. Preserve historical accuracy, provenance, privacy, security, functionality, branding and visual identity. Resolve barriers at their source, including shared templates and generators. Never invent descriptions or facts.

- Use semantic HTML, page language, descriptive titles, meaningful headings, landmarks, links, table headers, labels and instructions. Verify screen-reader names, roles, states, errors and status announcements. Support accessible authentication and error recovery.
- Ensure keyboard-only operation, skip navigation, logical focus order, visible and unobscured focus, no traps, predictable menus and dialogs, and focus restoration. Support mobile and tablet use, both orientations, sufficiently sized or spaced targets and alternatives to dragging and complex gestures.
- Test text and non-text contrast, color-independent meaning, readability, text spacing, 200% text resizing and reflow at 320 CSS pixels. Respect zoom, forced colors and motion preferences. Make timed and moving content controllable.
- Give images accurate contextual alternatives and mark decoration appropriately. Provide equivalent accessible documents, captions, transcripts and audio description as applicable. Make interactive maps, charts, historical timelines, search, filtering, forms and controls independently usable by keyboard and assistive technology. Provide equivalent text, lists or tables with the same approved information and actions.
- For each website task, maintain and run automated accessibility tests against the final rendered output before completion and publication. Cover new content, shared layouts, changed paths and interactive states at desktop and narrow widths. Integrate checks into builds and release workflows. Fail on violations and test errors. Fix regressions, regenerate affected output and retest. Never silently skip or weaken checks.
- Perform appropriate human checks including keyboard, screen readers, touch, zoom, focus order, alternative accuracy and full workflows. Record scope, tools, results, unresolved issues and human checks still needed. Keep unverified work explicitly incomplete. Never claim conformance on automated results alone.

For each new or newly encountered website and shared website starter, preserve existing instructions, add this section to its AGENTS.md and any effective override, and install or adapt the accessibility checks before delivery. Reuse the shared WCAG-2.2-AA starter under Codex Projects/Tools when available. Keep tests, internal records and private data outside public assets.
<!-- wcag22-aa:end -->

## Repository accessibility checks

Run "node .wcag/release.cjs" from the project root before release. Use .wcag/REVIEW.md for dependency setup and the human review record. Update .wcag/config.json with each changed route and interactive state. A direct hosting upload can bypass local checks. Always test the actual candidate and block release on failure.
