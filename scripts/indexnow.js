import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const key = "9268233ad90c9f1120d2776de0558da9";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://argosnotes.com").replace(/\/+$/, '');
// Only notify about posts published or updated recently; resubmitting every URL on every build looks like spam.
const RECENT_DAYS = 14;
const host = siteUrl.replace(/^https?:\/\//, '');

async function submitUrls() {
  try {
    const postsFilePath = path.join(__dirname, '../.velite/posts.json');
    if (!fs.existsSync(postsFilePath)) {
      console.log('[IndexNow] posts.json not found. Make sure velite is built.');
      return;
    }

    const postsData = JSON.parse(fs.readFileSync(postsFilePath, 'utf8'));
    const urls = [
      `${siteUrl}/`,
      `${siteUrl}/about`
    ];

    const cutoff = Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000;
    postsData.forEach(post => {
      const changed = new Date(post.updated || post.date).getTime();
      if (post.slug && changed >= cutoff) {
        urls.push(`${siteUrl}/posts/${post.slug}`);
      }
    });

    console.log(`[IndexNow] Submitting ${urls.length} URLs to IndexNow for host: ${host}...`);

    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify({
        host: host,
        key: key,
        keyLocation: `${siteUrl}/${key}.txt`,
        urlList: urls
      })
    });

    if (response.ok) {
      console.log('[IndexNow] Submission successful!');
    } else {
      const errorText = await response.text();
      console.error(`[IndexNow] Submission failed: ${response.status} ${response.statusText}`, errorText);
    }
  } catch (error) {
    console.error('[IndexNow] Error during IndexNow submission:', error);
  }
}

submitUrls();
