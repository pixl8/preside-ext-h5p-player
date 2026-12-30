# Pixl8 H5P Player for Preside

The [H5P](https://h5p.org) player as a self-contained web page. It adds no pages to a site by itself: another extension serves these files in a frame, and the two exchange messages.

## Licence

This extension is free software under the [GNU General Public License version 3](LICENSE), because it contains H5P's core scripts, which are under that licence. If you pass on a copy, pass on the licence, and the source or a way to get it.

| Files | From | Licence |
|---|---|---|
| `player/frame.bundle.js`, `player/styles`, `player/fonts` | [h5p-standalone](https://github.com/tunapanda/h5p-standalone) 3.8.2, unchanged | MIT, see `player/LICENSE-h5p-standalone.txt` |
| H5P's core scripts, inside `frame.bundle.js`, and its styles | [h5p-php-library](https://github.com/h5p/h5p-php-library), by way of h5p-standalone | GPL version 3, see `LICENSE` |
| jQuery 3.5.1, inside `frame.bundle.js` | [jQuery](https://github.com/jquery/jquery/tree/3.5.1), by way of H5P | MIT, see `player/LICENSE-jquery.txt` |
| [Inter](https://github.com/rsms/inter) and [Open Sans](https://github.com/googlefonts/opensans) fonts | Included with H5P | SIL Open Font License 1.1, see the folders in `player/fonts` |
| Everything else | Pixl8 Interactive | GPL version 3 |

The player itself is not in this repository: `build.sh` fetches it. Its readable source is attached to every release, and is commit [`b5ac7dd`](https://github.com/tunapanda/h5p-standalone/tree/b5ac7dd885c0234d0a17bd95a35fa8fb5689a68e) of h5p-standalone. To build it, run `yarn install --frozen-lockfile`, then `yarn build`. The files that puts in `dist` are the same as the ones fetched.

H5P activities are not part of this extension, and have licences of their own.

H5P is a registered trademark of H5P Group AS. This extension is made by Pixl8, and is not made or endorsed by H5P Group.

## Installing

Install `preside-ext-h5p-player.zip` from a [release](https://github.com/pixl8/preside-ext-h5p-player/releases). It has the player in it.

A copy of the repository needs the player first. Run `./build.sh`, which downloads h5p-standalone from npm and stops if the file is not exactly the one expected.

## Using it

The extension adds a feature, `h5pPlayer`, and a setting, `h5pPlayer.folder`, which is where the files are on disk.

Serve these addresses together, each relative to the same one:

| Address | What it is |
|---|---|
| `player.html` | `player.html` from the folder. Anything after a `?` is added to the addresses of the player's larger files, so change it when the player changes |
| `_player/…` | The other files in the folder |
| `_activity.json` | `title`, `language`, `library` (such as `H5P.MultiChoice 1.16`), `content` (the text of the activity's `content.json`), `fullScreen` (true or false) and `strings` (H5P's own wording) |
| `_libraries.js`, `_libraries.css` | The activity's libraries, joined in the order they are needed |
| `content/…` and each library's folder | The rest of the unpacked `.h5p` file |

An activity is other people's JavaScript. Serve everything with `Content-Security-Policy: sandbox allow-scripts` and use a sandboxed frame, so that it cannot reach your site.

### Messages

The player sends `{ source : "h5p-player", type, data }`:

| Type | Data |
|---|---|
| `ready` | None. Answer with `{ source : "h5p-host", state }`, where `state` is the last one saved, or empty |
| `state` | The person's place in the activity, as text to keep |
| `result` | `{ score, max }`, when they finish |
| `height` | The height the frame needs, in pixels |
| `error` | None. The activity could not be shown |

## Updating the player

1. In `build.sh`, change the version, fingerprint and source commit to those of the newer h5p-standalone. The comment there says where to find them.
2. Run `./build.sh` and try some activities.
3. Update the version and commit above, and check that the licences and jQuery version are still right.

## Making a release

Set the version in `box.json`, `manifest.json` and `CHANGELOG.md`, then push a tag such as `v1.0.0`. The build action makes the release.
