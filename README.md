# Waterloo art snapshots, 21 December 2026

This branch preserves intermediate Blender scenes from campus modeling work. Each top-level directory names the original checkout. Paths inside it are relative to that checkout’s .refs directory. These working versions may require external textures or linked files.

The [matching prerelease](https://github.com/hanzpo/waterloo/releases/tag/art-20261221) carries the game exports in waterloo-exports.tar. Extract it at the root of a fresh checkout of this branch and run `shasum -a 256 -c SHA256SUMS` to verify the scenes and exports. Identical files are stored only once. The playable game remains on main.
