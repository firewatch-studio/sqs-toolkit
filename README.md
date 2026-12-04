# Firewatch Squarespace Toolkit

Reusable layout tools for Squarespace 7.1, triggered by section IDs.

## Install

Add only the tools a site needs to Settings > Developer Tools > Code Injection > Header.
Replace `1.2.0` with the release you want.

```html
<!-- Firewatch Toolkit -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.2.0/quick-grid.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.2.0/featured.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.2.0/marquee.min.css">
<script src="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.2.0/marquee.min.js" defer></script>
```

Always use a version tag in the URL, never a branch, so updates never reach a live site until its URL is changed.

## Tools

### Quick Grid
Even grid for summary blocks.

| Section ID ends with | Desktop | Mobile |
|---|---|---|
| `-grid-3x` | 3 columns | 2 columns |
| `-grid-3x1x` | 3 columns | 1 column |

Works for 1x through 6x.

### Featured
First summary item spans the full row. Add after a Quick Grid ID: `programs-grid-2x1x-featured`.

### Marquee
Single row of summary items scrolling on an infinite loop. Needs both `marquee.css` and `marquee.js`.

Add `-marquee` to the section ID, plus any of these optional words after it, in any order:

| Word | Effect |
|---|---|
| `-slow` | slower scroll (35px per second) |
| `-fast` | faster scroll (110px per second) |
| `-fade` | soft fade at the left and right edges |

Examples: `home-sponsors-marquee`, `home-sponsors-marquee-slow-fade`.

Default speed is 60px per second, so the pace stays the same no matter how many logos there are. Hovering the logos with a mouse eases the scroll to a stop. Visitors with reduced motion turned on see a static row.

Set the summary block layout to Grid, not Carousel. Do not combine with `-grid-`.

Speed, item width and spacing can be overridden per site with any selector:

```css
.page-section[id*="home-sponsors"] {
  --marquee-speed: 45;
  --marquee-item-width: 140px;
  --marquee-spacing: 60px;
}
```

## Releasing an update

1. Commit changes.
2. On GitHub, Releases > Draft a new release, with a new tag (for example `v1.2.0`).
3. Update a site's URLs to the new version when it's ready to use it.
