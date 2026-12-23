# Orange Design Library · redesign and release guide

## Install in littleironical/orange-design-system

This is an overlay for the existing repository. Retain snapshot.mjs and the existing secrets. Extract the ZIP and put template/, CLAUDE.md, foundations.mjs and .github/workflows/library.yml at the repository root, replacing the existing workflow. Check that .github is included in the commit. Keep the preview separate. Merge to main and run Actions → Orange Library → Run workflow once. A manual run on main publishes to GitHub Pages if validation succeeds. Save the prior commit so you can revert and rerun if needed.

Check the foundation counts in the run log, compare live cards with published Figma components and open one example of each group. Select a different variant, edit a label, reset it and paste the three snippets into a blank page. Publish a small change to the Orange Button library. Look for repository_dispatch in Actions. A scheduled run confirms the fallback only. If there is no dispatch, inspect the Figma webhook delivery log and Worker response for LIBRARY_PUBLISH. A successful PING alone does not test publication.

## Visual guidelines

Use the Dashboard frame 2055:16123 and component frame 2055:16417 for appearance. The cream sidebar and header, yellow selection, orange accents and title ink come from the dashboard layers. At review the wordmark was Righteous 30, the titles Montserrat 48/800, section headings 24/600 and navigation 16. Use white surfaces, thin dividers, rounded corners, flat cards and fine gray preview dots. Active navigation has two orange edges. Card artwork keeps the component's own styling. The slice logo is exported from the frame. The linked fonts cover Montserrat, Righteous and Inter. Supply web fonts separately if a new family is introduced.

## Layout rules

At 1728 × 1117 both screens use a 280 px rail, 82 px header, 24 px content inset and 28 px section gaps. Dashboard order is introduction, two actions, five equal statistics and three columns of cards with 240 px previews and white footers. Detail uses a title and Figma link, then a 980 × 600 stage beside 420 px properties inside one rounded container. Controls are 44 px high. Code spans the full width beneath. On smaller screens reduce columns, move existing links into a scrollable row and stack properties beneath the stage. These responsive choices extend the desktop frames.

## Interaction rules

Follow the reference site's behavior only for controls in the frames. Explore Components scrolls to the grid. Cards and navigation open the same addressable component, with browser history and a highlighted route. Open in Figma targets the file or source group. Property changes use real combinations and retain as many other selections as possible. Editable text updates the preview and snippets together. Reset restores defaults. Each component retains its configuration while browsing during a session. HTML, CSS and JS switch the code view. Copy Code copies the visible tab and confirms success. Foundation tiles copy color values, type CSS or SVG. No extra search, themes, downloads or tabs.

## Consistency and automation

Keep the template in version control. The workflow assembles it from the checked-out commit and validates generated component names, variant order, distinct options and snippet presence. Counts come from the data. The existing Cloudflare passcode and file filter stay in place. The twice-hourly scheduled comparison includes published styles, sets and components. A matching dispatch or manual run always rebuilds.

The foundations reader uses file_content:read on Colors 2055:1048, Typography 2055:894, Icons 2055:1353 and dashboard layers. Preserve those IDs, the Rectangle swatch layers, type rows and category → Icons → row → instance hierarchy. These frames are read at their latest saved state when a build runs, which can include drafts. Frame-only edits do not guarantee a publish notification or inventory change. Use a manual run for those changes or publish a related library asset. For strict release isolation, use a separate approved file version. Solid vector paths are supported. Check masks, gradients, image fills and custom fonts visually. Do not include private details in those boards.

The separate preview combines deployed examples, a Figma theme and foundation snapshot, and reference-site icons. It is not used in a production build. The live API calls, Claude generation and deployment require verification on GitHub.
