/**
 * NSS IIT Bhubaneswar - event publisher (Google Apps Script).
 *
 * One Google Form submission by the coordinator:
 *   1. adds the photo and a blog post to the website repo on GitHub
 *      (Vercel rebuilds nss.iitbbs.ac.in in about 2 minutes),
 *   2. posts it to the NSS Facebook Page, Instagram and X through Buffer,
 *   3. emails the submitter what happened.
 * setup() also creates the volunteer registration form used by "Join NSS".
 *
 * Secrets live in Project Settings > Script properties, never in this file.
 * Full instructions: automation/README.md in the website repo.
 */

const CONFIG = {
  repo: 'Himsh1216/NSS-website',
  branch: 'main',
  blogFile: 'src/data/blogPosts.json',
  imageDir: 'public/events', // served on the site as /events/<year>/<post-id>.jpg
  siteUrl: 'https://nss.iitbbs.ac.in',
  hashtags: ['#NSS', '#NSSIITBBS', '#IITBhubaneswar', '#NotMeButYou'],
  // Question titles in the event form. Answers are read by these titles, so keep them in sync.
  q: {
    title: 'Event title',
    date: 'Event date',
    venue: 'Venue',
    type: 'Event type',
    summary: 'One-line summary',
    description: 'Full description',
    participants: 'Number of participants',
    partners: 'Organised with',
    photo: 'Event photo', // File upload question: add it by hand (see README), Apps Script cannot create it
    photoAlt: 'What does the photo show?',
    social: 'Post on Facebook, Instagram and X?',
    hashtags: 'Extra hashtags',
  },
  eventTypes: ['Healthcare', 'Environmental', 'Community Service', 'Education', 'Awareness', 'Other'],
  volunteerAreas: [
    'Teaching and Education', 'Environmental Conservation', 'Healthcare Awareness', 'Community Development',
    'Disaster Relief', 'Social Awareness Campaigns', 'Rural Development', 'Technical Skill Training',
  ],
};

/* ------------------------------------------------------------------ setup */

/** Run once from the editor. Creates both forms, their response sheets and the submit triggers. */
function setup() {
  const p = PropertiesService.getScriptProperties();
  const eventForm = openOrCreate_('EVENT_FORM_ID', buildEventForm_);
  const volunteerForm = openOrCreate_('VOLUNTEER_FORM_ID', buildVolunteerForm_);
  ensureTrigger_('onEventSubmit', eventForm);
  ensureTrigger_('onVolunteerSubmit', volunteerForm);

  const lines = [
    'Event report form (share only with the coordinator and core team):',
    '  edit: ' + eventForm.getEditUrl(),
    '  fill: ' + eventForm.getPublishedUrl(),
    'Volunteer registration form (goes on the website "Join NSS" buttons):',
    '  edit: ' + volunteerForm.getEditUrl(),
    '  fill: ' + volunteerForm.getPublishedUrl(),
    '',
    'Next: add the "' + CONFIG.q.photo + '" file upload question to the event form (README step 4),',
    'then fill the script properties and run checkSetup().',
  ];
  Logger.log(lines.join('\n'));
  p.setProperty('SETUP_DONE', new Date().toISOString());
}

function openOrCreate_(key, build) {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty(key);
  if (id) {
    try { return FormApp.openById(id); } catch (err) { Logger.log(key + ' points to a missing form, creating a new one.'); }
  }
  const form = build();
  p.setProperty(key, form.getId());
  return form;
}

function buildEventForm_() {
  const q = CONFIG.q;
  const form = FormApp.create('NSS IIT Bhubaneswar - Event report');
  form.setDescription(
    'Fill this after each event. Submitting publishes the report on nss.iitbbs.ac.in and, if you choose, ' +
    'on the NSS Facebook Page, Instagram and X. Only approved NSS accounts can publish. ' +
    'Photo tip: landscape 4:5 to 1.91:1 or square works on every platform.'
  );
  collectVerifiedEmails_(form);
  try { form.setRequireLogin(true); } catch (err) { /* only possible for Google Workspace accounts */ }

  form.addTextItem().setTitle(q.title).setRequired(true);
  form.addDateItem().setTitle(q.date).setRequired(true);
  form.addTextItem().setTitle(q.venue).setHelpText('e.g. Community Centre, IIT Bhubaneswar').setRequired(true);
  form.addMultipleChoiceItem().setTitle(q.type).setChoiceValues(CONFIG.eventTypes).setRequired(true);
  form.addTextItem().setTitle(q.summary)
    .setHelpText('Shown on the blog card and on X. Up to 200 characters.')
    .setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(200).build())
    .setRequired(true);
  form.addParagraphTextItem().setTitle(q.description)
    .setHelpText('The full report. Leave an empty line between paragraphs. Write only what happened; names and numbers must be correct.')
    .setRequired(true);
  form.addTextItem().setTitle(q.participants)
    .setValidation(FormApp.createTextValidation().requireWholeNumber().build());
  form.addTextItem().setTitle(q.partners).setHelpText('Other clubs or organisations, if any.');
  form.addTextItem().setTitle(q.photoAlt)
    .setHelpText('One line for screen readers, e.g. "Volunteers planting saplings near the hostel".');
  form.addMultipleChoiceItem().setTitle(q.social).setChoiceValues(['Yes', 'No, website only']).setRequired(true);
  form.addTextItem().setTitle(q.hashtags).setHelpText('Optional, e.g. #BloodDonation #UMEED');

  const sheet = SpreadsheetApp.create('NSS event reports (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  return form;
}

function buildVolunteerForm_() {
  const form = FormApp.create('Join NSS IIT Bhubaneswar');
  form.setDescription('Register as a National Service Scheme volunteer at IIT Bhubaneswar. Not Me But You.');
  collectVerifiedEmails_(form);
  try { form.setRequireLogin(true); } catch (err) { /* only possible for Google Workspace accounts */ }

  form.addTextItem().setTitle('Full name').setRequired(true);
  form.addTextItem().setTitle('Roll number').setRequired(true);
  form.addTextItem().setTitle('Phone number')
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[0-9]{10}$')
      .setHelpText('Enter a 10-digit number').build())
    .setRequired(true);
  form.addListItem().setTitle('Programme')
    .setChoiceValues(['B.Tech', 'Dual Degree', 'M.Tech', 'M.Sc', 'Ph.D', 'Other']).setRequired(true);
  form.addListItem().setTitle('Year of study').setChoiceValues(['1st', '2nd', '3rd', '4th', '5th']).setRequired(true);
  form.addParagraphTextItem().setTitle('Why do you want to join NSS?').setRequired(true);
  form.addCheckboxItem().setTitle('Areas you are interested in').setChoiceValues(CONFIG.volunteerAreas);
  form.addMultipleChoiceItem().setTitle('Availability')
    .setChoiceValues(['Weekends only', 'Weekdays only', 'Both weekdays and weekends', 'Flexible']).setRequired(true);
  form.addParagraphTextItem().setTitle('Previous volunteering experience (optional)');

  const sheet = SpreadsheetApp.create('NSS volunteer registrations (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  return form;
}

function collectVerifiedEmails_(form) {
  if (FormApp.EmailCollectionType && form.setEmailCollectionType) {
    form.setEmailCollectionType(FormApp.EmailCollectionType.VERIFIED);
  } else {
    form.setCollectEmail(true);
  }
}

function ensureTrigger_(handler, form) {
  const exists = ScriptApp.getProjectTriggers().some(
    (t) => t.getHandlerFunction() === handler && t.getTriggerSourceId() === form.getId()
  );
  if (!exists) ScriptApp.newTrigger(handler).forForm(form).onFormSubmit().create();
}

/** Run after filling the script properties: checks GitHub and Buffer access without posting anything. */
function checkSetup() {
  const out = [];
  ['GITHUB_TOKEN', 'BUFFER_API_KEY', 'ALLOWED_EMAILS', 'NOTIFY_EMAIL'].forEach((k) => {
    out.push((prop_(k) ? 'ok      ' : 'MISSING ') + k);
  });
  try {
    const repo = github_('get', '');
    out.push('ok      GitHub: can ' + (repo.permissions && repo.permissions.push ? 'write to ' : 'only READ ') + repo.full_name);
    out.push('ok      Blog file has ' + getBlog_().posts.length + ' posts');
  } catch (err) { out.push('FAIL    GitHub: ' + err.message); }
  try {
    const channels = bufferChannels_();
    out.push('ok      Buffer channels: ' + channels.map((c) => c.service + ' (' + c.name + ')').join(', '));
  } catch (err) { out.push('FAIL    Buffer: ' + err.message); }
  Logger.log(out.join('\n'));
}

/** Shows what the latest event form response would publish, without publishing it. */
function previewLatestResponse() {
  const form = FormApp.openById(prop_('EVENT_FORM_ID', true));
  const responses = form.getResponses();
  if (!responses.length) { Logger.log('No responses yet.'); return; }
  const a = answers_(responses[responses.length - 1]);
  const post = buildPost_(a);
  const url = postUrl_(post.id);
  const tags = hashtags_(a.hashtags);
  Logger.log(JSON.stringify(post, null, 2));
  Logger.log('--- X ---\n' + xText_(post, url, tags));
  Logger.log('--- Facebook ---\n' + facebookText_(post, url, tags));
  Logger.log('--- Instagram ---\n' + instagramText_(post, tags));
}

/**
 * Dry run for social media: uploads a sample photo to Buffer and builds the Facebook, Instagram and X posts
 * for the newest blog post exactly as a real submission would, but saves them as drafts and deletes them again.
 * Nothing is published. Run it after setup, or whenever the Buffer key or a channel connection changes.
 */
function testSocialDrafts() {
  const posts = getBlog_().posts.slice().sort((x, y) => String(y.isoDate || '').localeCompare(String(x.isoDate || '')));
  const sample = posts[0];
  const imageUrl = 'https://raw.githubusercontent.com/' + CONFIG.repo + '/' + CONFIG.branch + '/public/og-image.png';
  const created = [];
  const lines = publishToSocial_(sample, { hashtags: '' }, imageUrl, postUrl_(sample.id), { draft: true, created: created });
  created.forEach((id) => {
    try {
      const data = buffer_(
        'mutation DeletePost($input: DeletePostInput!) { deletePost(input: $input) { ' +
        '... on DeletePostSuccess { id } ... on MutationError { message } } }',
        { input: { id: id } }
      );
      const result = data.deletePost || {};
      lines.push(result.id ? 'Draft ' + id + ' deleted.' : 'Draft ' + id + ' NOT deleted (' + result.message + '): remove it in Buffer > Drafts.');
    } catch (err) {
      lines.push('Draft ' + id + ' NOT deleted (' + err.message + '): remove it in Buffer > Drafts.');
    }
  });
  Logger.log('Dry run with "' + sample.title + '" and the NSS banner as the photo. Nothing was published.\n' + lines.join('\n'));
}

/* ---------------------------------------------------------- form handlers */

function onEventSubmit(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5 * 60 * 1000);
  const report = [];
  let submitter = '';
  try {
    submitter = String(e.response.getRespondentEmail() || '').toLowerCase();
    const allowed = prop_('ALLOWED_EMAILS', true).toLowerCase().split(/[\s,;]+/).filter(Boolean);
    if (!allowed.includes(submitter)) {
      notify_([], 'NSS event form: response not published',
        'A response from ' + (submitter || 'an unknown account') + ' was not published because that account ' +
        'is not in ALLOWED_EMAILS. Add it there if it should be able to publish.');
      return;
    }

    const a = answers_(e.response);
    const post = buildPost_(a);
    post.id = uniqueId_(post.id, getBlog_().posts);

    let rawImageUrl = '';
    if (a.photoIds.length) {
      const photo = fetchPhoto_(a.photoIds[0]);
      const path = CONFIG.imageDir + '/' + post.isoDate.slice(0, 4) + '/' + post.id + '.' + photo.ext;
      putFile_(path, Utilities.base64Encode(photo.bytes), 'Add photo for "' + post.title + '" (via Google Form)');
      post.image = '/' + path.replace(/^public\//, '');
      // The repo is public, so the photo is reachable here as soon as it is committed.
      rawImageUrl = 'https://raw.githubusercontent.com/' + CONFIG.repo + '/' + CONFIG.branch + '/' + path;
      report.push('Photo saved to the website.');
    } else {
      report.push('No photo attached: the blog shows the NSS placeholder image, and Instagram is skipped.');
    }

    savePost_(post);
    const url = postUrl_(post.id);
    report.push('Blog post added. It goes live in about 2 minutes: ' + url);

    if (a.social) {
      report.push.apply(report, publishToSocial_(post, a, rawImageUrl, url));
    } else {
      report.push('Social media: skipped (you chose website only).');
    }
    notify_([submitter], 'Published: ' + post.title, report.join('\n'));
  } catch (err) {
    console.error(err);
    report.push('ERROR: ' + (err && err.message ? err.message : err));
    report.push('Nothing after the error was published. Fix the cause and submit the form again.');
    notify_([submitter], 'NSS event form: publishing failed', report.join('\n'));
  } finally {
    lock.releaseLock();
  }
}

function onVolunteerSubmit(e) {
  const to = prop_('VOLUNTEER_NOTIFY_EMAIL') || prop_('NOTIFY_EMAIL');
  if (!to) return;
  const lines = ['New NSS volunteer registration', 'Email: ' + (e.response.getRespondentEmail() || '-'), ''];
  e.response.getItemResponses().forEach((r) => {
    const v = r.getResponse();
    lines.push(r.getItem().getTitle() + ': ' + (Array.isArray(v) ? v.join(', ') : v));
  });
  MailApp.sendEmail(to, 'New NSS volunteer registration', lines.join('\n'));
}

/* ------------------------------------------------------- reading the form */

function answers_(response) {
  const q = CONFIG.q;
  const byTitle = {};
  response.getItemResponses().forEach((r) => { byTitle[r.getItem().getTitle().trim()] = r.getResponse(); });
  const text = (title) => (byTitle[title] == null ? '' : String(byTitle[title]).trim());
  const photo = byTitle[q.photo];
  return {
    title: text(q.title),
    date: text(q.date), // YYYY-MM-DD
    venue: text(q.venue),
    type: text(q.type) || 'Other',
    summary: text(q.summary),
    description: text(q.description),
    participants: parseInt(text(q.participants), 10) || 0,
    partners: text(q.partners),
    photoIds: Array.isArray(photo) ? photo : photo ? [String(photo)] : [],
    photoAlt: text(q.photoAlt),
    social: /^yes/i.test(text(q.social)),
    hashtags: text(q.hashtags),
  };
}

function buildPost_(a) {
  if (!a.title || !/^\d{4}-\d{2}-\d{2}$/.test(a.date)) throw new Error('The form needs an event title and date.');
  return {
    id: slug_(a.title) + '-' + a.date.slice(0, 4),
    title: a.title,
    date: displayDate_(a.date),
    isoDate: a.date,
    summary: a.summary,
    content: a.description.replace(/\r\n/g, '\n'),
    image: '',
    imageAlt: a.photoAlt || a.title,
    stats: { type: a.type, participants: a.participants, location: a.venue, duration: '' },
    team: [],
    tags: hashtags_(a.hashtags).filter((t) => CONFIG.hashtags.indexOf(t) < 0).map((t) => t.slice(1)),
    organizer: a.partners ? 'NSS IIT BBS with ' + a.partners : 'NSS IIT BBS',
  };
}

function slug_(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'event';
}

function uniqueId_(id, posts) {
  let candidate = id;
  for (let n = 2; posts.some((p) => p.id === candidate); n++) candidate = id + '-' + n;
  return candidate;
}

function displayDate_(iso) {
  const parts = iso.split('-').map(Number);
  const d = parts[2];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const suffix = d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th';
  return d + suffix + ' ' + months[parts[1] - 1] + ' ' + parts[0];
}

function postUrl_(id) {
  return CONFIG.siteUrl + '/blog?post=' + encodeURIComponent(id);
}

/** Drive's thumbnail service returns a resized JPEG (max 1600 px), which keeps the site fast and suits Instagram. */
function fetchPhoto_(fileId) {
  try {
    const res = UrlFetchApp.fetch('https://drive.google.com/thumbnail?sz=w1600&id=' + encodeURIComponent(fileId), {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      muteHttpExceptions: true,
    });
    const headers = res.getHeaders();
    const type = String(headers['Content-Type'] || headers['content-type'] || '');
    if (res.getResponseCode() === 200 && type.indexOf('image/') === 0 && res.getContent().length > 10000) {
      return { bytes: res.getContent(), ext: type.indexOf('png') >= 0 ? 'png' : 'jpg' };
    }
  } catch (err) {
    console.warn('Resized copy unavailable, using the original photo: ' + err);
  }
  const blob = DriveApp.getFileById(fileId).getBlob();
  if (blob.getBytes().length > 4 * 1024 * 1024) {
    throw new Error('The photo is over 4 MB and could not be resized. Upload a smaller JPEG and submit again.');
  }
  return { bytes: blob.getBytes(), ext: /png/i.test(blob.getContentType()) ? 'png' : 'jpg' };
}

/* ------------------------------------------------------------------ GitHub */

function github_(method, path, body) {
  const url = 'https://api.github.com/repos/' + CONFIG.repo + (path ? '/' + path : '');
  const options = {
    method: method,
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + prop_('GITHUB_TOKEN', true),
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  };
  if (body) { options.contentType = 'application/json'; options.payload = JSON.stringify(body); }
  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const text = res.getContentText();
  if (code >= 300) {
    const err = new Error('GitHub ' + method.toUpperCase() + ' ' + (path || 'repo') + ' failed (' + code + '): ' + text.slice(0, 300));
    err.status = code;
    throw err;
  }
  return text ? JSON.parse(text) : {};
}

function getBlog_() {
  const file = github_('get', 'contents/' + CONFIG.blogFile + '?ref=' + CONFIG.branch);
  let json;
  if (file.content) {
    json = Utilities.newBlob(Utilities.base64Decode(file.content.replace(/\n/g, ''))).getDataAsString('UTF-8');
  } else {
    // Files over 1 MB come without inline content.
    json = UrlFetchApp.fetch(file.download_url).getContentText('UTF-8');
  }
  return { sha: file.sha, posts: JSON.parse(json) };
}

function putFile_(path, base64, message) {
  let sha;
  try { sha = github_('get', 'contents/' + path + '?ref=' + CONFIG.branch).sha; } catch (err) { if (err.status !== 404) throw err; }
  return github_('put', 'contents/' + path, { message: message, content: base64, branch: CONFIG.branch, sha: sha });
}

/** Adds the post to the blog file, retrying if someone else committed in between. */
function savePost_(post) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const blog = getBlog_();
    const posts = blog.posts.filter((p) => p.id !== post.id);
    posts.unshift(post);
    posts.sort((x, y) => String(y.isoDate || '').localeCompare(String(x.isoDate || '')));
    const content = Utilities.base64Encode(JSON.stringify(posts, null, 2) + '\n', Utilities.Charset.UTF_8);
    try {
      github_('put', 'contents/' + CONFIG.blogFile, {
        message: 'Add blog post: ' + post.title + ' (via Google Form)',
        content: content,
        branch: CONFIG.branch,
        sha: blog.sha,
      });
      return;
    } catch (err) {
      if ((err.status !== 409 && err.status !== 422) || attempt === 3) throw err;
      Utilities.sleep(2000);
    }
  }
}

/* ------------------------------------------------------------------ Buffer */

function buffer_(query, variables) {
  const res = UrlFetchApp.fetch('https://api.buffer.com', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + prop_('BUFFER_API_KEY', true) },
    payload: JSON.stringify({ query: query, variables: variables || {} }),
  });
  const text = res.getContentText();
  const body = text ? JSON.parse(text) : {};
  if (res.getResponseCode() >= 300 || body.errors) throw new Error('Buffer API (' + res.getResponseCode() + '): ' + text.slice(0, 300));
  return body.data;
}

function bufferOrgId_() {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty('BUFFER_ORG_ID');
  if (!id) {
    const orgs = buffer_('query { account { organizations { id name } } }').account.organizations;
    if (!orgs.length) throw new Error('The Buffer account has no organization.');
    id = orgs[0].id;
    p.setProperty('BUFFER_ORG_ID', id);
  }
  return id;
}

/** Facebook, Instagram and X channels connected in Buffer (or only BUFFER_CHANNEL_IDS, if set). */
function bufferChannels_() {
  const data = buffer_(
    'query Channels($input: ChannelsInput!) { channels(input: $input) { id name service } }',
    { input: { organizationId: bufferOrgId_() } }
  );
  const only = prop_('BUFFER_CHANNEL_IDS').split(/[\s,;]+/).filter(Boolean);
  return data.channels.filter((c) =>
    only.length ? only.indexOf(c.id) >= 0 : /^(facebook|instagram|twitter|x)$/i.test(String(c.service))
  );
}

/** Buffer has no file upload: it downloads the photo from a public URL and returns an asset id. */
function bufferUploadImage_(url, name) {
  const res = UrlFetchApp.fetch('https://uploads.buffer.com/uploads/url', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + prop_('BUFFER_API_KEY', true), Prefer: 'wait=55' },
    payload: JSON.stringify({ url: url, metadata: { name: name, organizationId: bufferOrgId_() } }),
  });
  const code = res.getResponseCode();
  const body = JSON.parse(res.getContentText() || '{}');
  if (code === 200 && body.id) return body.id;
  if (code === 202 && body.id) {
    for (let i = 0; i < 12; i++) {
      Utilities.sleep(5000);
      const data = buffer_(
        'query Assets($input: AssetsInput!) { assets(input: $input) { id status } }',
        { input: { ids: [body.id], organizationId: bufferOrgId_() } }
      );
      const asset = (data.assets || [])[0];
      if (asset && asset.status === 'ready') return body.id;
      if (asset && asset.status === 'failed') break;
    }
  }
  throw new Error('Buffer could not take the photo (' + code + '): ' + res.getContentText().slice(0, 200));
}

/**
 * Posts to every connected channel through Buffer. With options.draft the posts are saved as Buffer drafts
 * instead (nothing is published) and their ids are pushed to options.created.
 */
function publishToSocial_(post, a, imageUrl, url, options) {
  const opts = options || {};
  const out = [];
  const tags = hashtags_(a.hashtags);
  let channels;
  try { channels = bufferChannels_(); } catch (err) { return ['Social media: FAILED to reach Buffer: ' + err.message]; }
  if (!channels.length) return ['Social media: no Facebook, Instagram or X account is connected in Buffer.'];

  let assetId = '';
  if (imageUrl) {
    try { assetId = bufferUploadImage_(imageUrl, post.id + imageUrl.slice(imageUrl.lastIndexOf('.'))); }
    catch (err) { out.push('Photo upload to Buffer FAILED (' + err.message + '); posting text only, Instagram skipped.'); }
  }

  channels.forEach((c) => {
    const service = String(c.service).toLowerCase();
    if (service === 'instagram' && !assetId) { out.push('Instagram: skipped (Instagram posts need a photo).'); return; }
    const input = {
      channelId: c.id,
      schedulingType: 'automatic',
      mode: opts.draft ? 'addToQueue' : 'shareNow',
      assets: assetId ? [{ image: { id: assetId } }] : [],
    };
    if (opts.draft) input.saveToDraft = true;
    if (service === 'instagram') {
      input.text = instagramText_(post, tags);
      input.metadata = { instagram: { type: 'post', shouldShareToFeed: true } };
    } else if (service === 'facebook') {
      input.text = facebookText_(post, url, tags);
      input.metadata = { facebook: { type: 'post' } };
    } else {
      input.text = xText_(post, url, tags);
    }
    try {
      const data = buffer_(
        'mutation CreatePost($input: CreatePostInput!) { createPost(input: $input) { ' +
        '... on PostActionSuccess { post { id } } ... on MutationError { message } } }',
        { input: input }
      );
      const result = data.createPost || {};
      out.push(c.service + ' (' + c.name + '): ' + (result.post ? (opts.draft ? 'draft OK' : 'posted') : 'FAILED - ' + result.message));
      if (result.post && opts.created) opts.created.push(result.post.id);
    } catch (err) {
      out.push(c.service + ' (' + c.name + '): FAILED - ' + err.message);
    }
  });
  return out;
}

/* ---------------------------------------------------------- post texts */

function hashtags_(extra) {
  const tags = CONFIG.hashtags.slice();
  String(extra || '').split(/[\s,]+/).filter(Boolean).forEach((t) => {
    const tag = '#' + t.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '');
    if (tag.length > 1 && tags.indexOf(tag) < 0) tags.push(tag);
  });
  return tags;
}

function clip_(s, max) {
  return s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

function where_(post) {
  return post.date + (post.stats.location ? ' · ' + post.stats.location : '');
}

/** X: 280 characters; a link always counts as 23. */
function xText_(post, url, tags) {
  const tagText = tags.slice(0, 3).join(' ');
  const budget = 280 - 23 - 2 - tagText.length - 2;
  return clip_(post.title + '\n' + post.summary, budget) + '\n\n' + url + '\n\n' + tagText;
}

function facebookText_(post, url, tags) {
  const paragraphs = post.content.split(/\n\s*\n/).filter((p) => p.trim());
  const excerpt = clip_(paragraphs.slice(0, 2).join('\n\n'), 900);
  return post.title + '\n' + where_(post) + '\n\n' + excerpt + '\n\nRead the full report: ' + url + '\n\n' + tags.join(' ');
}

/** Instagram: 2,200 characters, and links in captions are not clickable. */
function instagramText_(post, tags) {
  const tagText = tags.slice(0, 15).join(' ');
  const tail = '\n\nFull report on nss.iitbbs.ac.in (link in bio).\n\n' + tagText;
  const head = post.title + '\n' + where_(post) + '\n\n';
  return head + clip_(post.content, 2200 - head.length - tail.length) + tail;
}

/* ----------------------------------------------------------------- utils */

function prop_(key, required) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (required && !value) throw new Error('Script property ' + key + ' is not set (Project Settings > Script properties).');
  return value || '';
}

function notify_(to, subject, body) {
  const list = to.concat(prop_('NOTIFY_EMAIL').split(/[\s,;]+/)).filter(Boolean);
  const unique = list.filter((x, i) => list.indexOf(x) === i);
  if (unique.length) MailApp.sendEmail(unique.join(','), subject, body);
}
