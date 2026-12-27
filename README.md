# Undertone

Five interactive soundscapes drawn in light. Move a finger or a pointer through the current. Turn sound on to hear what the drawing is following.

**Dylan Michael Todd** · [Portfolio](https://dylanmichaeltodd.com/)

![The Water soundscape in Undertone](assets/img/orbit.webp)

## Play

Open `index.html` in a modern browser. Keep the assets folder beside it. There are no package installs, accounts or external services.

- Choose **Water**, **Canopy**, **Storm**, **Embers** or **Earth**. Choosing a scene holds it. Copy the address to share that selection.
- **Auto** changes scenes after roughly 20 seconds of active playback. Choose **Hold** to stay with the current scene.
- **Sound** starts or mutes the selected loop. Motion and sound have separate controls. A hidden tab mutes the audio.
- **Pause** freezes the drawing. Reduced motion starts paused. All five scene choices are buttons you can reach with Tab.
- Use the upper-right control for fullscreen where supported. A vertical swipe still scrolls on mobile.

After deployment, append `#water`, `#canopy`, `#storm`, `#embers` or `#earth` to the player URL for a direct link. Sound always starts off.

## Inside the drawing

[orbit.js](assets/js/orbit.js) samples a spatial curve, then winds strands and particles around it. Each scene changes that curve and its palette. Shared coordinates let one shape flow into the next. A seeded generator keeps the particle layout stable.

[light.js](assets/js/light.js) tracks a short trail of pointer positions, crossfades the loops and measures their combined signal with a Web Audio analyser. Low, middle and high frequency energy, overall amplitude and sudden attacks drive the drawing. Silent mode uses a steady input. WebGL draws the full field, with a Canvas 2D fallback.

[scenes.js](assets/audio/scenes.js) requests one compressed track when needed. Each track is the original MP3 wrapped in a local script so that opening the page from disk works. The cache retains up to two decoded scenes. [solo.js](assets/js/solo.js) adds direct links and fullscreen to the standalone player.

## Check and export

Use Node.js 24 from the repository root.

```sh
node --test
node tools/build.mjs
```

The build recreates two generated directories. Keep edits in the source files.

| Output | Contents |
| --- | --- |
| `dist/` | Standalone site, including local fonts, notices and artwork |
| `portfolio/` | Updated player, engine, scene files and styles for the existing personalWeb project |

The portfolio export uses the fonts and stamp already in personalWeb. Merge its contents into that project's root and keep the homepage, contact form and gallery. The homepage embeds the player controls directly. If the control markup changes, update that copy too.

GitHub Actions runs the checks and attaches both builds to the workflow run. Publishing and deployment remain separate steps. For a static host, serve `dist/` after running the build, or serve the source root directly.

Before releasing a change, try switching scenes mid-fade, muting while a track loads, opening a scene link, leaving the tab and resizing the window. Check the fallback on a device with WebGL disabled.

## Credits

Undertone began as the interactive opening of [Dylan Michael Todd’s studio](https://github.com/dylantodd/personalWeb). The five audio loops, poster, mark and drawing code in this version came from that project. The bundled Cormorant, DM Sans and DM Mono font files have their own [license notices](assets/fonts/).
