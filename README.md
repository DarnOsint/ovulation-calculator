## 💖 Support This Free Tool — Donate to Keep It Running!
This tool is 100% free. If it saved you time or money, please consider a small donation:
- **Bitcoin (BTC):** `bc1pzwa89e05x3ym25729tdduc0t77ktpe2xf24mwlw6ryamx3dz6v9q478eul`
- **Solana (SOL):** `DScse4Skd1JpW3sc7RrdMeJdZVkUpXw6X98B28Uv9Gmp`

Your support keeps this project free for everyone. Thank you! 🙏

---

# Ovulation Calculator 2025 | Free Fertile Window and Ovulation Date Tool

A free, private, browser-based ovulation and fertile window calculator. No sign-up, no tracking, no data sent anywhere.

Or simply visit: https://DarnOsint.github.io/ovulation-calculator

## Features

- Calculates your ovulation date based on your last menstrual period (LMP) and cycle length
- Shows your full fertile window (5 days before ovulation through ovulation day)
- Displays conception probability by day with a visual chart
- Predicts your next expected period date
- Interactive mini calendar highlighting period days, fertile window, ovulation day, and next period
- Shows the next 3 months of projected cycles
- 100% client-side — no data leaves your device
- Mobile-first responsive design with a warm dark theme
- Works offline after first load

## How It Works

The calculator uses the standard luteal phase method:

- **Ovulation Day** = First Day of Last Period + (Cycle Length - 14)
- **Fertile Window** = Ovulation Day - 5 through Ovulation Day
- **Peak Fertility Days** = Ovulation Day - 1 and Ovulation Day itself
- **Next Period** = First Day of Last Period + Cycle Length

Conception probability by day relative to ovulation:

| Day Relative to Ovulation | Probability |
|---|---|
| -5 days | 10% |
| -4 days | 12% |
| -3 days | 16% |
| -2 days | 27% |
| -1 day (peak) | 33% |
| 0 (ovulation day) | 20% |
| +1 day | 0% |

## Install & Run Locally

No build tools or dependencies required. Plain HTML, CSS, and JavaScript.

```bash
# Clone the repository
git clone https://github.com/DarnOsint/ovulation-calculator.git

# Enter the directory
cd ovulation-calculator

# Open in your browser
open index.html
```

Or serve it locally with Python:

```bash
python3 -m http.server 8080
# Then open http://localhost:8080 in your browser
```

## Or Simply Visit

https://DarnOsint.github.io/ovulation-calculator

## Privacy

All calculations happen entirely in your browser. No personal health data is ever transmitted, stored on a server, or shared with any third party.

## License

MIT — see [LICENSE](LICENSE) for details.

## Disclaimer

This tool is for informational purposes only and does not constitute medical advice. Consult a qualified healthcare provider for fertility guidance.
