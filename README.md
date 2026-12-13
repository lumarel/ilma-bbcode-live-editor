# BBCode Live Editor
[![Netlify Status](https://api.netlify.com/api/v1/badges/9c3a5902-9208-4039-a08d-984253ded8fd/deploy-status)](https://app.netlify.com/sites/bbcode-editor/deploys)

**Current Features**
* Live preview
* Switchable MyAnimeList (MAL) BBCode preview
* Sync Scrolling
* Several Themes: Clear Sky, Sunset, Dawn, Glutton
* Changing editor and preview font and font size
* Shortcuts
* Can be installed as a PWA
* Save as text file
* Open txt and docx file
* Save and sync on cloud

**Note**

Open **Settings** and choose **BBCode flavor**: **Jcink** (default) or **MyAnimeList**. The choice is remembered locally; switching does not modify your BBCode or save state. In MAL mode, alignment buttons insert `[center]`, `[right]`, and `[justify]`, and font sizes use percentages (50, 150, 200). HTML and dice-roll controls are disabled because MAL does not support them.

**Jcink** labels the original Jcink-style custom parser: the page's keywords name Jcink, and its extensions include `[dohtml]`, `[roll]`, and `[align=...]`. It derives from the credited qgustavor renderer, not an official Jcink parser, so the label indicates its orientation rather than exact Jcink compatibility.

The MAL preview supports the tags in [MAL's BBCode guide](https://myanimelist.net/info.php?go=bbcode), including nested formatting, numbered lists, attributed quotes, collapsible named spoilers, image dimensions/alignment, YouTube IDs, and literal code/preformatted blocks. Unsupported tags remain visible as text. Smart punctuation is not applied in MAL mode so that raw text and quoted attributes remain intact. This is a local approximation of MAL rendering, not a guarantee of identical styling or support in every MAL field.

YouTube embeds use `https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=1`, matching the rendered video in [MAL's BBCode reference thread](https://myanimelist.net/forum/?topicid=398237).

For focused browser tests, serve the repository locally (for example, `python3 -m http.server 8000`) and open `http://localhost:8000/tests/mal.html`. Tests run on that origin's local storage; use a separate port from your normal editor.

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