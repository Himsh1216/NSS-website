# Event publisher: Google Form → website, Facebook, Instagram, X

The coordinator fills one Google Form after an event. The script in `nss-publisher.gs` then:

1. saves the photo and a new post to this repo (`public/events/` and `src/data/blogPosts.json`); Vercel rebuilds nss.iitbbs.ac.in in about 2 minutes,
2. posts the event to the NSS Facebook Page, Instagram and X through Buffer (free plan, 3 accounts),
3. emails the submitter what was published, or what failed.

`setup()` also creates the **Join NSS** volunteer form that the website links to.

Only accounts listed in `ALLOWED_EMAILS` can publish. Responses from anyone else are ignored and reported to `NOTIFY_EMAIL`.

## One-time setup (about 20 minutes)

Do everything with the **NSS coordinator Google account**, so the forms and script stay with the unit when students graduate.

### 1. Buffer

1. Sign up at buffer.com (Free plan).
2. Connect three channels:
   - **Facebook Page**: NSS IIT BBS Khordha. Log in with a Facebook profile that has full control of the Page.
   - **Instagram**: nss_iitbbs_khordha. It's a Business profile linked to that Page.
   - **X**: @nssiitbbkhordha.
3. Go to Settings → API (publish.buffer.com/settings/api) and create an API key. Keep it for step 4.

### 2. GitHub token

On the GitHub account that owns this repo, open Settings → Developer settings → Fine-grained tokens → Generate new token, and set:

- Repository access: Only select repositories → **NSS-website**
- Permissions: **Contents: Read and write** (nothing else)
- Expiration: up to 1 year. Set a reminder to renew it and update the script property.

### 3. Create the script and the forms

1. Open script.google.com → New project, and name it "NSS publisher".
2. Replace the contents of `Code.gs` with `nss-publisher.gs`, then save.
3. Choose `setup` in the function menu, click Run and allow the permissions it asks for.
4. Open the Execution log and copy the four form links it prints.

### 4. Add the photo question by hand

Apps Script can't create file-upload questions, so add it yourself:

1. Open the **event form's edit link** and add a question.
2. Set the type to **File upload**.
3. Set the title to exactly `Event photo`.
4. Allow only specific file types → Image, maximum 1 file, maximum size 10 MB.
5. Drag it to just below "Full description".

Photo tip: Instagram accepts shapes from 4:5 (portrait) to 1.91:1 (landscape). A square photo is always safe.

### 5. Script properties

Go to Project Settings → Script properties and add:

| Property | Value |
|---|---|
| `GITHUB_TOKEN` | token from step 2 |
| `BUFFER_API_KEY` | key from step 1 |
| `ALLOWED_EMAILS` | accounts allowed to publish, comma-separated (coordinator, core team) |
| `NOTIFY_EMAIL` | who gets a copy of every result email |
| `VOLUNTEER_NOTIFY_EMAIL` | optional: who is emailed about each new volunteer (defaults to `NOTIFY_EMAIL`) |
| `BUFFER_CHANNEL_IDS` | optional: limit posting to these Buffer channel ids |

### 6. Check and test

1. Run `checkSetup`. Every line should start with `ok`.
2. Run `testSocialDrafts`. It builds the Facebook, Instagram and X posts for the newest blog post as Buffer drafts, then deletes them, so nothing is published. Every channel should say `draft OK`.
3. Submit a test event and choose **No, website only**.
4. Check the result email, then the blog about 2 minutes later.
5. To remove the test post, delete its entry from `src/data/blogPosts.json` on GitHub.

To see exactly what the latest response would post, without posting it, run `previewLatestResponse`.

### 7. Website link

Paste the volunteer form's **fill** link into `volunteerFormUrl` in `src/siteConfig.js`. Until it's set, "Join NSS Today" opens an email to the coordinator.

## Day to day

- **Publish**: fill the event form. Keep its link with the coordinator and core team only.
- **Fix a typo on the website**: edit the post in `src/data/blogPosts.json` on GitHub, and the site rebuilds by itself.
- **Fix or delete a social post**: do it on that platform, or in Buffer.

## Limits worth knowing

- **Buffer Free plan**: 3 channels. Posts go out immediately ("share now"), so the queue limit of 10 doesn't apply.
- **X**: 280 characters, so the script posts the title, the summary, the blog link and 3 hashtags.
- **Instagram**: needs a photo. Captions can't contain clickable links, so the script says "link in bio".
- **If one platform fails, the others still post.** The result email lists each one.
