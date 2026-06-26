# 🚀 Stellar Journey to Mastery: Web3 Authentication

A premium, modern Web3 landing page and interactive mission control dashboard built for the **Stellar Journey to Mastery** challenge.

This project implements standard crypto authentication protocols using MetaMask, displays wallet stats (addresses and real-time gas balances), features a futuristic responsive dark UI, and uses interactive canvas backgrounds to create an immersive cosmic experience.

---

## 🌌 Features
- **MetaMask Integration:** Instant wallet signature connection.
- **Dynamic Session Cache:** Retains wallet status on page refreshes using local cache states.
- **Telemetry Indicators:** Monitors real-time Ether balance and translates it into a thruster fuel progress bar.
- **Active Milestones Tracker:** Live checkmark system which changes status as connection state and fuel availability update.
- **Copy-to-Clipboard Utility:** One-click copy of wallet addresses with active status indicators.
- **Interactive Space Starfield:** A lightweight HTML5 Canvas star network that dynamically reacts to cursor movement.
- **100% Mobile Responsive:** Optimized grid configurations scaling from smart watches to desktop monitors.

---

## 🛠️ Getting Started (Beginner Friendly)

Since this app uses vanilla HTML, CSS, and JavaScript, it has **zero build dependencies** and can be run instantly in any browser.

### Option A: Local Dev Server (Recommended)
1. Ensure you have [VS Code](https://code.visualstudio.com/) installed.
2. Install the extension **Live Server** (by Ritwick Dey).
3. Open this folder in VS Code, right-click `index.html`, and select **Open with Live Server**.
4. The website will automatically launch at `http://127.0.0.1:5500`.

### Option B: Quick Static Server (via Python/Node)
If you have Python installed, open your terminal in this directory and run:
```bash
# Python 3
python -m http.server 8000
```
Then visit `http://localhost:8000`.

If you have Node.js installed, run:
```bash
npx serve .
```
Then visit `http://localhost:3000`.

---

## 🦊 Calibrating MetaMask & Getting Test Fuel

To fully experience the interactive milestone system, follow these steps to add testnet tokens:

1. **Install MetaMask:** Download the browser extension from [metamask.io](https://metamask.io/).
2. **Switch to Sepolia Network:**
   - Open MetaMask, click the Network selector (top-left dropdown).
   - Show test networks if hidden.
   - Select **Sepolia**.
3. **Get Free Sepolia Test ETH (Fuel):**
   - Head over to a free Sepolia Faucet (e.g., [sepoliafaucet.com](https://sepoliafaucet.com/) or [infura.io/faucet/sepolia](https://www.infura.io/faucet/sepolia)).
   - Paste your wallet address and claim free Sepolia ETH.
4. **Link Your Wallet:** Connect your wallet on the Stellar landing page to see your fuel gauges fill and the step milestones unlock!

---

## 🚀 Easy Deployment

This project is fully ready for zero-configuration static web hosting:

### Deploy to Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in this folder and follow the prompts.

### Deploy to GitHub Pages
1. Push this folder to a public GitHub repository.
2. Go to **Settings** > **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** and choose `main` (or `master`).
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.
