/**
 * Site configuration for Beyond the Scrubs.
 *
 * Optional Google Sheets Live Sync:
 * To enable live updates from a Google Sheet without re-uploading files:
 * 1. In Google Sheets: File -> Share -> Publish to web -> Select your sheet -> CSV -> Publish.
 * 2. Paste the generated CSV URL into `googleSheetCsvUrl` below.
 * 3. Expected columns in row 1:
 *    career_id, title, short_overview, detailed_overview, education, setting, focus,
 *    image, pro_name, pro_workplace, pro_experience, pro_bio, question, answer
 *    (Repeat rows with the same career_id for each Q&A item.)
 *
 * Leave blank ("") to use data/careers.json directly.
 */
window.SITE_CONFIG = {
  googleSheetCsvUrl: "",
  defaultCareerImage: "assets/images/default-career.jpg",
  localDataPath: "data/careers.json",
  draftStorageKey: "beyond_the_scrubs_draft_v1"
};
