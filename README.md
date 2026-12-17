# Beyond the Scrubs — High School Medical Career Exploration

A static, zero-dependency medical career exploration website featuring a persistent top navigation bar, a 3-column career grid synced to navigation tabs, detailed career pages with a **Real-Life Professional Spotlight**, and collapsible Q&A cards.

## Preview Locally
Because modern browsers block `fetch("data/careers.json")` on `file://` URLs, run a quick local static server from this folder:

```powershell
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

---

## Editing Text & Adding New Careers

### Option 1: Visual Edit Mode (`?edit=1`) + Drag-and-Drop Publish
1. Open **`http://localhost:8000/?edit=1`** (or click **Customize / Edit Template** in the footer).
2. Click any text on the page (site title, home overview, career descriptions, doctor bio, Q&As) to edit it directly.
3. Use **+ Add Career** or **+ Add Question** to add new tabs/questions anytime.
4. Click **Download careers.json** in the top dark toolbar and replace `data/careers.json` in your project folder.

### Option 2: Optional Live Google Sheets Sync
1. Put your career rows in a Google Sheet with columns:
   `career_id, title, short_overview, detailed_overview, education, setting, focus, image, pro_name, pro_workplace, pro_experience, pro_bio, question, answer`
2. In Google Sheets, click **File → Share → Publish to web → CSV** and copy the URL.
3. Paste that URL into `googleSheetCsvUrl` inside `js/config.js`.
4. The site will fetch live updates from Google Sheets on refresh and automatically fall back to `data/careers.json` if offline.

---

## Free Web Hosting (for Teacher Presentations)
- **Netlify Drop (Fastest, 10 seconds):** Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop this entire `Capstone Project` folder to get an instant public URL.
- **GitHub Pages:** Push this folder to a GitHub repository and enable **Settings → Pages → Deploy from branch (`main`)**.
