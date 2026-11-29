# FuturePath AI

**Your Future, Your Path!** A static education and career exploration site built with HTML, CSS, vanilla JavaScript, JSON, Netlify Functions and the Gemini API.

## Project layout

- `index.html` and `pages/` contain the homepage and feature pages.
- `css/` contains the shared design system and page styles.
- `js/` contains reusable browser behavior and page interactions.
- `data/` contains representative starter records. Verify institution-specific information before relying on it.
- `components/` contains reusable navigation, footer, search and card snippets.
- `netlify/functions/ai-assistant.js` calls Gemini without exposing its key in browser code.

## Run locally

1. Install Node.js 22.6 or newer and npm.
2. Open the `FuturePathAI` folder in VS Code.
3. Copy the example environment file, then open `.env` in VS Code and put your Gemini API key after `GEMINI_API_KEY=`:

   ```powershell
   Copy-Item .env.example .env
   ```

   Get a key from [Google AI Studio](https://aistudio.google.com/apikey). Keep it in `.env` only; `.env` is ignored by Git. Never paste the key into chat, HTML, or browser JavaScript.

4. Start the local site and function:

   ```powershell
   npm run dev
   ```

   Open `http://127.0.0.1:8888`. The local server routes assistant requests to the same Netlify Function used in deployment. With a valid key, the assistant reports **Live AI mode**. Without one, it clearly reports **Demo mode**.

   If you previously ran the static-only server, stop it with `Ctrl+C` and restart using `npm run dev`.

## Configure Gemini on Netlify

1. In Netlify, open the site dashboard and go to **Site configuration → Environment variables**.
2. Add `GEMINI_API_KEY` as a secret environment variable for the deployed site and deploy contexts. Enter the key value directly in Netlify—not in project files or chat.
3. Trigger a new deploy so the function receives the variable.
4. Open `/pages/ai-assistant.html`, ask a question, and confirm the page labels the response as live AI. Without a configured key, the function returns explicitly labeled demo responses.

The function validates request size, uses a server-side timeout, and returns a user-facing error when Gemini fails. It does not expose the key to the browser.

## Upload to GitHub

Create an empty repository on GitHub, then from this project directory run:

```powershell
git init
git add .
git commit -m "Build FuturePath AI starter site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own repository URL. Do not commit `.env`.

## Deploy to Netlify

1. Sign in to Netlify and choose **Add new site → Import an existing project**.
2. Connect the GitHub repository containing this project.
3. Set the **Base directory** to `FuturePathAI` when using the `Phani1610/futurepath_ai` repository, because the project files are in that subfolder. Leave it blank only if the project files are at the repository root.
4. Set the publish directory to `.` and the functions directory to `netlify/functions` (these values are also in `netlify.toml`).
5. Add the `GEMINI_API_KEY` environment variable in Netlify and deploy.
6. Verify the homepage, navigation, responsive menu, theme switch, filters, quiz, education explorer and official-source links.
7. Test a question in the assistant. With a configured key it should use live AI; without one it should explicitly identify demo mode.

Set `GEMINI_API_KEY` in the Netlify site environment settings before deploying. It is never required in browser code or committed to Git. After connecting the Git repository, each push to the configured production branch can trigger a deploy; use Netlify's **Deploys** page to publish or retry a deploy.

## Data accuracy

Education and career details are representative guidance. Admissions, exam rules, deadlines, scholarship benefits, fees and employment outcomes change by location and institution. The college directory intentionally starts empty rather than presenting unverified colleges, fees, rankings or placements. Use linked official authorities and institution sources before applying.

## Checks

Run the included JavaScript syntax check:

```powershell
npm run check
```