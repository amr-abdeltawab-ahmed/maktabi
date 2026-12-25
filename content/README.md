# Editing the site

Everything about you lives in this folder. Change a file, rebuild, done. A mistake stops the build with the file and field name (`npm run test:unit` checks the same thing quickly).

| File | What is in it |
|---|---|
| `site.json` | Titles, greetings, page headings, messages, `url`, `showPlaceholders` |
| `profile.json` | Name, role, city, email, links, CV, availability, portrait, About texts |
| `office.json` | The room: each zone's label, hint, lamp position, picture, camera, previous and next |
| `experience.json` | Jobs and education; `to: null` means now |
| `skills.json` | Technology ids and names, and how they are grouped |
| `projects/*.json` | One file per project |
| `system-designs/*.json` | One file per diagram |
| `open-source.json` | Repositories, libraries, contributions |
| `achievements.json` | Frames and certificates |
| `desk.json`, `coffee.json` | My desk and the coffee corner |
| `images.json` | Source picture and sizes of every image |

## Writing text

- `[Something in brackets]` shows as a dashed amber placeholder. Replace it with the real text.
- `**bold**` is the only formatting.
- To hide every unfilled placeholder for launch, set `"showPlaceholders": false` in `site.json`.
- A link you do not have yet is `null`; no button is shown for it.

## Where "used it" comes from

You never type it. A skill is matched by its id against `tech` in `experience.json` and in personal projects. A row's `note` is shown only when nothing matches.

## CV

`cv` in `profile.json` is used by every CV button:

- `"/cv.pdf"`: put the file at `public/cv.pdf`; the button downloads it. If the file is missing, the build warns and behaves as with `null`.
- `"https://..."`: opens that address in a new tab.
- `null`: the button leads to `/recruiter/`, where it prints the page (Save as PDF).

Except for `Amr-Abdeltawab.pdf`, Git ignores PDF files directly in `public/`, so a CV with private details is not published by accident.

## Add a project

1. Create `projects/my-project.json`. Copy a short one such as `knotera.json`; `slug` must equal the file name.
2. `tech` uses ids from `skills.json`; add new technologies there first. The first three show on cards.
3. `order` sets the position. `"featured": true` puts it among the three on the home page. The first featured project also gets the lamp on the display stands (`shortTitle`, or `title`); with none, that lamp is hidden. The room itself shows no project, so adding, renaming or removing one never touches the 3D model or the pictures.
4. A cover: copy the picture to `content/pictures/projects/`, add an entry to `images.json` (`"projects/my-project": { "source": "content/pictures/projects/my-project.png", "widths": [450, 900] }`), run `npm run images`, set `"cover": "projects/my-project"` and describe it in `coverAlt`. `screens` work the same way. Widths larger than the source are not useful.

## Add a certificate

Add an item to `achievements.json` with a `certificate` block: `facts`, `text`, `url` of the original (or `null`) and `image` (a name from `images.json`, or `null` for "picture not added"). `frame` is the position on the wall picture, in percent. There are six frames; `date: null` marks the empty one.

## Pictures

`npm run images` makes the WebP files in `public/images/` from the sources in `images.json`. The originals of the portrait, the section pictures and the phone office by night are not in the repository; their WebP files are, and the script keeps them.
