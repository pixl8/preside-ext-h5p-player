# Pixl8 H5P Player for Preside

Lets other Preside extensions show [H5P](https://h5p.org) activities. It runs an activity in a web page of its own, which the other extension serves in a frame. It adds no pages to a site by itself.

H5P's player is not in this repository. A build script downloads it from npm.

## Installing

With CommandBox, from [ForgeBox](https://www.forgebox.io/view/preside-ext-h5p-player):

```
box install preside-ext-h5p-player
```

That package has the player in it. To work from a copy of this repository instead, run `./build.sh` first. It downloads [h5p-standalone](https://github.com/tunapanda/h5p-standalone) 3.8.2 into the `player` folder, and stops if the file is not exactly the one expected.

## Licence

The code in this repository is by Pixl8 Interactive, and is free software under the [GNU General Public License version 3](LICENSE). That is the licence of H5P's core scripts, which it runs with.

The build script downloads these, which are other people's work:

| What | Where it goes | Licence |
|---|---|---|
| [H5P's core scripts, styles and icons](https://github.com/h5p/h5p-php-library) | `player/frame.bundle.js`, `player/styles`, `player/fonts` | GPL version 3, see [LICENSE](LICENSE) |
| [h5p-standalone](https://github.com/tunapanda/h5p-standalone), which packages them | `player/frame.bundle.js` | MIT, see [its licence](player/LICENSE-h5p-standalone.txt) |
| [jQuery](https://github.com/jquery/jquery/tree/3.5.1) 3.5.1, which H5P uses | `player/frame.bundle.js` | MIT, see [its licence](player/LICENSE-jquery.txt) |
| [Inter](https://github.com/rsms/inter) and [Open Sans](https://github.com/googlefonts/opensans) fonts | `player/fonts` | SIL Open Font License 1.1, in each font's folder |

Once the player has been downloaded, the extension as a whole is under GPL version 3. If you give someone a copy, include the licences, and the source or a way to get it.

The player's source is [this commit of h5p-standalone](https://github.com/tunapanda/h5p-standalone/tree/b5ac7dd885c0234d0a17bd95a35fa8fb5689a68e). There is a copy with every [release](https://github.com/pixl8/preside-ext-h5p-player/releases).

H5P activities have licences of their own.

H5P is a registered trademark of H5P Group AS. This extension is made by Pixl8, and is not made or endorsed by H5P Group.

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
3. In this file, update the versions and the link to the source, and check that the licences are still right.

## Making a release

Add the changes to `CHANGELOG.md`, then push a tag such as `v1.0.0`. The build takes the version from the tag, makes a GitHub release with the package and the player's source, and publishes the package to ForgeBox. Pushing a branch such as `release-1.0.0` does the same for a snapshot version.
