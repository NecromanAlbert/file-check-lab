# File Check Lab

[Open the free tools](https://necromanalbert.github.io/file-check-lab/?via=github) · [Compare Shopify product images](https://necromanalbert.github.io/file-check-lab/variants/?via=github) · [Combine CSV files](https://necromanalbert.github.io/file-check-lab/csv/?via=github)

## Two sizes. One shirt. Why did the color change?

[Get the offline checker, two CSVs and sample photos](https://github.com/NecromanAlbert/file-check-lab/releases/tag/variant-images-v1.0.0) · [Watch the walkthrough](https://youtu.be/18Wyt3VnFwc)

In the sample catalog, a coral shirt in size S switches to the navy photo after a CSV import. Size M loses its image. Both colors still exist in the product gallery.

[![Demo with one variant pointing to two different product photos](variants/preview.jpg)](https://necromanalbert.github.io/file-check-lab/variants/?via=github)

1. Open the [variant image checker](https://necromanalbert.github.io/file-check-lab/variants/?via=github). Download the two fictional example files at the bottom.
2. Open the latest CSV first. The sample has four rows to check.
3. Compare it with the original. Two more issues surface, including a missing row. Download the review list and check the affected variants by hand.

The checker compares **assignments**. A shared image might be correct. A renamed file might be the same picture. The tool never fetches your image URLs, asks for store access or writes to Shopify. The checklist and examples are for review only.

## More tools

- [Find exact duplicate photos](https://necromanalbert.github.io/file-check-lab/photos/?via=github) even when their names differ.
- [Preserve 16-digit order IDs in Excel](https://necromanalbert.github.io/file-check-lab/excel/?via=github) with a sample CSV and workbook.
- [Test a PDF invoice](https://necromanalbert.github.io/file-check-lab/invoice/?via=github) for a reading-order error.
- [Make a stickman MP4](https://necromanalbert.github.io/file-check-lab/fliptrack/?via=github) or [animate a satellite in orbit](https://necromanalbert.github.io/file-check-lab/orbit/?via=github).

## Does the old link still point to the same product?

[Check product redirects by SKU](https://necromanalbert.github.io/file-check-lab/routes/?via=github). In the example, both jackets exist in the new catalogue. Only one has SKU 0409. Compare old paths, proposed redirects and new products without a store login. This checks file agreement only. Verify live responses separately.

## Local use

No build required. Open the tool folder's index.html in a current desktop browser, or use the downloadable project ZIP where available. Video export depends on browser codec support.

Files, captions and images stay in the browser. On the hosted site, limited action counts and a temporary session code go to Google Apps Script. Open **Usage counts & opt-out** on the page to turn this off. Offline projects send no usage counts.
