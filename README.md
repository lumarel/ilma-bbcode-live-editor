# BBCode Live Editor
[![Netlify Status](https://api.netlify.com/api/v1/badges/9c3a5902-9208-4039-a08d-984253ded8fd/deploy-status)](https://app.netlify.com/sites/bbcode-editor/deploys)

**Current Features**
* Live preview
* Switchable Jcink, MyAnimeList (MAL), XenForo, phpBB, and MyBB BBCode previews
* Sync Scrolling
* Several Themes: Clear Sky, Sunset, Dawn, Glutton
* Changing editor and preview font and font size
* Shortcuts
* Can be installed as a PWA
* Save as text file
* Open txt and docx file
* Save and sync on cloud

**Note**

Open **Settings** and choose **BBCode flavor**: **Jcink** (default), **MyAnimeList**, **XenForo**, **phpBB**, or **MyBB**. The choice is remembered locally; switching does not modify your BBCode or save state. In MAL mode, alignment buttons insert `[center]`, `[right]`, and `[justify]`, and font sizes use percentages (50, 150, 200). HTML and dice-roll controls are enabled only for Jcink.

**Jcink** labels the original Jcink-style custom parser: the page's keywords name Jcink, and its extensions include `[dohtml]`, `[roll]`, and `[align=...]`. It derives from the credited qgustavor renderer, not an official Jcink parser, so the label indicates its orientation rather than exact Jcink compatibility.

The MAL preview supports the tags in [MAL's BBCode guide](https://myanimelist.net/info.php?go=bbcode), including nested formatting, numbered lists, attributed quotes, collapsible named spoilers, image dimensions/alignment, YouTube IDs, and literal code/preformatted blocks. Unsupported tags remain visible as text. Smart punctuation is not applied in MAL mode so that raw text and quoted attributes remain intact. This is a local approximation of MAL rendering, not a guarantee of identical styling or support in every MAL field.

In MAL mode, the preview size switcher offers **Full**, **Forum**, and **Messages**. Full uses the usual fluid preview; Forum and Messages use an 11px Verdana base, normal line spacing, and text widths of 876px and 776px respectively. The message width is based on a measured message cell's content area, inside its padding. Narrower preview panes scroll horizontally. The choice is remembered and does not change the editor, other flavors, or the BBCode; percentage sizes scale from the preview base.

The editor and preview use native scrollbars, with synchronized scrolling. Scrollbar appearance and auto-hide behavior depend on browser and operating-system settings.

YouTube embeds use `https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=1`, matching the rendered video in [MAL's BBCode reference thread](https://myanimelist.net/forum/?topicid=398237).

The **XenForo** preview follows its [default BBCode reference](https://xenforo.com/community/help/bb-codes/): sizes 1-7, left/center/right alignment, quotes, block and clickable inline spoilers, literal and rich code/inline code, plain text, indentation, headings, tables with headers, email links, and `[media=youtube]VIDEO_ID[/media]`. The size buttons insert 1, 5, and 7. Justify and horizontal-rule controls are disabled. Smart punctuation is not applied in XenForo mode. Code language names are displayed, but syntax highlighting is not provided.

XenForo attachments, user/profile links, galleries, other media providers, and custom forum tags remain visible as BBCode because they require forum-specific data or unsupported integrations. Styling is a local approximation, not a pixel-identical copy of a forum theme.

The **phpBB** preview supports the common built-in tags described in [phpBB's BBCode guide](https://github.com/phpbb/phpbb/blob/3.3.x/phpBB/language/en/help/bbcode.php), including percentage sizes, quoted authors, code blocks, email links, and numbered, alphabetical, Roman numeral, and styled bullet lists. Size buttons insert 50, 150, and 200. Alignment, strikethrough, font, spoilers, tables, and horizontal rules are disabled because they are not default phpBB tags. Smart punctuation is disabled to preserve code and quote attributes. Attachments, Flash, automatic links, and forum-specific custom tags are not previewed; board settings can also restrict tags and sizes.

The **MyBB** preview supports common built-in [MyCode](https://github.com/mybb/mybb/blob/feature/inc/languages/english/helpdocs.lang.php), including `[align=...]`, named or numeric sizes, quotes, lists, image dimensions/alignment, code, PHP code, and `[video=youtube]` with a YouTube URL. Numeric sizes follow MyBB's current default template in points, clamped to 1–50; size buttons insert `small`, `large`, and `xx-large`. PHP syntax highlighting is not provided. Tables and spoilers are not default MyCode and their toolbar controls are disabled. Smart punctuation is disabled to preserve code and quote attributes.

MyBB forum settings can disable tags and alter templates. Attachments, other video providers, automatic links, smilies, quote post links/timestamps, and custom MyCode are not previewed; unsupported tags remain visible. Rendering is an approximation.

For focused browser tests of all flavors, serve the repository locally (for example, `python3 -m http.server 8000`) and open `http://localhost:8000/tests/mal.html`. Tests run on that origin's local storage; use a separate port from your normal editor.

When changing `css/style.less`, increment the stylesheet's `v` query in `index.html`, `sw.js`, and `tests/mal.html` along with the service worker cache version. This prevents older cached styles from being used with newer page markup.

To run locally and enable cloud/firebase, add your own configuration on `firebase.js`. On your firebase project, create a database on firestore and create document named 'documents'.

```const firebaseConfig = {
    apiKey: apiKey,
    authDomain: authDomain,
    projectId: projectId,
    storageBucket: storageBucket
    messagingSenderId: messagingSenderId,
    appId: appId
};```

**Credits**
*   Inspired by [Marcdown](https://github.com/liyasthomas/marcdown).
*   Using javascript bbcode rendering from [qgustavor](https://codepen.io/qgustavor/pen/RaZmVR).