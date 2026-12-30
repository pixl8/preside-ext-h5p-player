#!/usr/bin/env bash
#
# Fetches the H5P player, which is not kept in this repository.
#
#   ./build.sh            puts the player in the player folder, ready to use
#   ./build.sh package    also makes the extension's zip file, and the player's source, in the build folder
#
# This file is part of preside-ext-h5p-player.
# Copyright (C) 2026 Pixl8 Interactive. Licensed under the GNU General Public License version 3: see LICENSE.

set -euo pipefail

PLAYER_VERSION="3.8.2"
# From https://registry.npmjs.org/h5p-standalone/3.8.2: dist.integrity (without "sha512-") and gitHead
PLAYER_SHA512="r7eQtTzBk/dbaQZ+tA9XD5FeSmyMxlypRZXudiheCnC8zAT0/zNgUvO4MZtZaznwfYVo98o7do5uxLTUQrxxwg=="
SOURCE_COMMIT="b5ac7dd885c0234d0a17bd95a35fa8fb5689a68e"

cd "$( dirname "${BASH_SOURCE[0]}" )"

tmp="$( mktemp -d )"
trap 'rm -rf "$tmp"' EXIT

echo "Fetching h5p-standalone $PLAYER_VERSION"
curl -fsSL --retry 3 -o "$tmp/player.tgz" "https://registry.npmjs.org/h5p-standalone/-/h5p-standalone-$PLAYER_VERSION.tgz"

# Stop if the download is not exactly the file that was checked when the version was chosen
actual="$( openssl dgst -sha512 -binary "$tmp/player.tgz" | openssl base64 -A )"
if [[ "$actual" != "$PLAYER_SHA512" ]]; then
	echo "The download does not have the expected fingerprint, so nothing was changed." >&2
	exit 1
fi

tar -xzf "$tmp/player.tgz" -C "$tmp"
rm -rf player/frame.bundle.js player/styles player/fonts
cp -R "$tmp/package/dist/frame.bundle.js" "$tmp/package/dist/styles" "$tmp/package/dist/fonts" player/
echo "The player is in the player folder"

if [[ "${1:-}" != "package" ]]; then
	exit 0
fi

rm -rf build
mkdir build

# The licence asks for the source to be available with every copy. Git checks it against the commit
git init -q "$tmp/source"
git -C "$tmp/source" fetch -q --depth 1 https://github.com/tunapanda/h5p-standalone.git "$SOURCE_COMMIT"
git -C "$tmp/source" archive --format=tar.gz --prefix="h5p-standalone-$PLAYER_VERSION/" -o "$PWD/build/h5p-standalone-$PLAYER_VERSION-source.tar.gz" "$SOURCE_COMMIT"

zip -qrX build/preside-ext-h5p-player.zip box.json manifest.json LICENSE README.md CHANGELOG.md build.sh config player -x '*.DS_Store'
echo "The package and the player's source are in the build folder"
