# Robey Productions development instructions

These standards apply throughout RobeyProductions.com to all current and future development unless the user explicitly instructs otherwise. Follow the existing editing and image provenance guidance in [README.md](README.md).

## AI accessibility, machine readability, and automated navigation

1. **Use semantic HTML and logical headings.** Use native HTML elements and landmarks for their intended purposes. Give each page a descriptive primary heading and organize its sections with heading levels that reflect the content hierarchy.
2. **Make public educational content discoverable and permanent.** Give each public page, study guide, and historical record a stable URL. Use ordinary `<a href>` links with descriptive text so visitors and automated browsers can reach that content from public navigation, indexes, and related records.
3. **Make essential information available in the initial HTML.** Include the core educational content, navigation, and citations in the HTML response. Keep them readable and reachable with JavaScript disabled and without revealing content through clicks, filters, or interactive views.
4. **Publish accurate Schema.org JSON-LD.** Use relevant Schema.org types and properties where structured data helps describe a page or record. Use stable identifiers and canonical URLs, and validate that the structured data represents the same verified information that readers see.
5. **Automatically maintain XML sitemaps and navigable content indexes.** Generate both from the same public content inventory used to publish the site. Refresh them when public content is added, updated, moved, or retired. Check that every eligible public URL is represented and that index links resolve.
6. **Provide equivalents for maps, charts, and timelines.** Present the same essential public information in text and tables, and publish a structured public dataset where applicable. Link the equivalents directly from the interactive page and preserve source attribution and uncertainty in each form.
7. **Connect people, places, organizations, events, and sources.** Give these entities consistent identifiers and use cross-links that explain their relationships. Support each relationship with evidence and label uncertain connections clearly.
8. **Make navigation operable by browser agents and keyboard users.** Use native links for navigation and native buttons for actions. Give controls descriptive accessible names and programmatically exposed roles and states. Maintain a logical focus order, visible focus, and keyboard operation for menus and other navigation controls.
9. **Make each historical record independently locatable, understandable, verifiable, and citable.** Give it a permanent address and identifier, enough context to stand on its own, and a source citation with an archival reference or durable source link when available. Make gaps, uncertainty, and source access limits clear.
10. **Include automated accessibility and machine-readability tests in future development.** Add or update checks when changing public content or navigation. Cover semantic structure, accessible controls and keyboard paths, essential content with JavaScript disabled, structured data validity, sitemap and index coverage, and record links and citations. Run the relevant checks before publication.

## Preservation and publication safeguards

Preserve the existing visual design, historical accuracy, security protections, and functionality.

Never expose private information, restricted research, or sensitive geographical data. Use only publication-approved information and geographic precision in HTML, JSON-LD, sitemaps, indexes, datasets, downloads, and other public outputs. Apply these safeguards at the source so generated outputs carry only approved material.
