# Splitline

An offline fitness journal with illustrated year-in-review cards, activity statistics and device-specific health stories. Import your own Garmin, Huawei and Strava exports into your browser. The app runs locally without an account or API key.

## Try it

Download this repository and open **Splitline-Demo.html** in Chrome or Edge. It contains synthetic example data. Alternatively, visit the GitHub Pages demo if the repository owner has enabled it.

Choose **Import** to add activities. For a Garmin export, select the extracted activity folder. Splitline scans FIT files, excludes matching sessions and shows the remaining activities for review. Choose a date range if useful, then import the selected sessions. The folder scan currently handles FIT files. The file picker also accepts supported activity CSV, GPX, ZIP and Huawei motion-path JSON files.

Use **Health & recovery** for Garmin wellness/metrics JSON or ZIP exports, Huawei health-detail ZIPs, or a daily health CSV. Device estimates remain separate. Click **Save updated app** to download a private HTML copy containing your imported data. Open that copy next time. Changes are held in the tab until saved.

## Privacy and limitations

Files are processed in the browser. The application does not send fitness records to a server. Saved HTML and individual cards can contain private information, including health measurements and approximate locations. Review them before sharing. There is no automatic account sync.

Duplicate matching uses start time, sport and available distance or duration. Similar sessions can be excluded by mistake. Review your activity log if something seems missing. The folder scan has been tested with simulated FIT files; very large exports may take time. Browser support is best in current Chrome or Edge. Health estimates vary by device and are unsuitable for medical diagnosis.

## Build from source

Install Node.js 20.11 or newer. No npm dependencies are required.

```sh
npm test
npm run build
```

Open `dist/index.html`. The default build uses only synthetic data. To build a private copy from a Splitline data JSON file, keep it under `private/` and run

```sh
npm run build -- --data private/data.json --health private/health.json
```

The health argument is optional. Never publish a private build. The generated `dist/` directory and common export formats are ignored by Git.

## Publish the demo on GitHub Pages

1. Push this repository to GitHub.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Open **Actions → Publish synthetic demo to Pages → Run workflow**.
4. Open the deployment link when the workflow finishes.

The workflow builds the synthetic demo and runs the tests. Deployment is manual. Visitors can use the hosted app to import their own files in their browser. The **Test and build** workflow also produces a downloadable demo artifact on pushes and pull requests.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/template.html` | Page layout and styles |
| `src/00-ui.js` – `src/08-app.js` | Interface, activity parsing, cards, charts and application state |
| `src/01-geography.js` | Offline place index |
| `src/85-wellness.js` | Garmin and Huawei health export readers |
| `src/89-fit-scan.js` | Folder scanning and duplicate review |
| `src/90-health.js`, `src/91-health-stories.js` | Health imports and device-specific stories |
| `examples/` | Synthetic demo data and health CSV template |
| `scripts/build.mjs` | Builds the standalone HTML |
| `tests/` | Automated tests |

To add a card, start with the helpers in `src/07-cards.js` or `src/06-bsides.js`. Written activity interpretations live in `src/04-interpretations.js`. Files are concatenated in filename order, so preserve the order of the modules.

## Attribution and licence

Application code is provided under the MIT licence in `LICENSE`. The offline place index includes data derived from GeoNames via geonamescache, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Coordinates are rounded and matches are approximate. See [GeoNames](https://www.geonames.org/). The MIT licence does not replace the licence for third-party data.
