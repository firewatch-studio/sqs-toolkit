# Firewatch Squarespace Toolkit

Reusable layout tools for Squarespace 7.1, triggered by section IDs.

## Install

Add only the tools a site needs to Settings > Developer Tools > Code Injection > Header.
Replace `1.3.0` with the release you want.

```html
<!-- Firewatch Toolkit -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/quick-grid.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/featured.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/staggered.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/auto-grid.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/marquee.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/editor-labels.min.css">
<script src="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.3.0/marquee.min.js" defer></script>
```

Staggered Grid and Auto Grid load unminified on purpose: jsDelivr's automatic minifier breaks the `:has()` selectors they depend on. Any future file that uses `:has()` should do the same.

Always use a version tag in the URL, never a branch, so updates never reach a live site until its URL is changed.

## Tools

### Quick Grid
Even grid for summary blocks.

| Section ID contains | Desktop | Mobile |
|---|---|---|
| `-grid-3x` | 3 columns | 2 columns |
| `-grid-3x1x` | 3 columns | 1 column |
| `-grid-1x` | 1 column | 1 column |

Works for 1x through 6x.

### Featured
First summary item spans the full row. Add after a Quick Grid ID: `programs-grid-2x1x-featured`.

### Staggered Grid
One item per row, image and text side by side, with even rows flipped so the image alternates sides. Stacks on mobile.
Section ID contains `-grid-staggered`.

### Auto Grid
Column count follows the number of items: 1 item is 1 column, 2 is 2, 3 is 3, and 4 or more is 4. Two columns on mobile.
Section ID contains `-grid-auto`.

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

### Video Poster
Keeps each video block's thumbnail on screen until the video is actually playing, so visitors never see a black box with a spinner. Needs both `video-poster.css` and `video-poster.js`.
 
No section ID needed. Once the files are loaded, it applies to every Squarespace video block that has a thumbnail set.
 
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.1.0/video-poster.min.css">
<script src="https://cdn.jsdelivr.net/gh/firewatch-studio/sqs-toolkit@1.1.0/video-poster.min.js" defer></script>
```
 
### Editor Labels
In the Squarespace editor only, outlines each toolkit section and labels which tool it uses. Visitors never see them.

| Tool | Color |
|---|---|
| Quick Grid | green |
| Staggered Grid | blue |
| Auto Grid | orange |
| Marquee | teal |
| Featured | purple (second label) |

## Releasing an update

1. Commit changes.
2. On GitHub, Releases > Draft a new release, with a new tag (for example `v1.4.0`).
3. Update a site's URLs to the new version when it's ready to use it.
