# Extra Life

Old Android games, rebuilt to run on modern 64-bit phones. Live at **https://danc777777.github.io**.

## Add a game (about 2 minutes)

1. **Upload the APK.** Go to [Releases → Draft a new release](https://github.com/DanC777777/DanC777777.github.io/releases/new). Make a tag such as `beat-the-boss-2-v1`, drag the `.apk` into the box, and press **Publish release**.
2. **Copy the APK link.** On the release page, right-click (or long-press) the APK file → Copy link.
3. **Edit `games.js`.** Find the game, or copy a block for a new one. Set `status: "ready"`, paste the link into `apk`, then fill `version` and `size`. Commit.
4. **Optional cover.** Upload an image to `assets/covers/` and set `cover: "assets/covers/<name>.jpg"`. Without one, the site draws a pixel-art cover.

The site updates about a minute after each commit.

## Requests and votes

"Request a game" opens a GitHub issue form, which is labelled `request` automatically. The Requests section on the site lists open request issues, sorted by 👍 reactions, so a 👍 is a vote. Close an issue once the game is revived, or if you're not doing it.

## Files

- `index.html`: the whole site (layout, styles, script)
- `games.js`: the game list, the only file you need to edit
- `.github/ISSUE_TEMPLATE/request.yml`: the request form
