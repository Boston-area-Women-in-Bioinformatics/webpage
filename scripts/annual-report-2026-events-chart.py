#!/usr/bin/env python3
"""Rebuild the 2026 annual report "events by month and type" chart.

Redraws Samantha Klasfeld's chart from the BWIB-hosted events in
src/content/meetups/2026 (partnerEvent not true), Jan 15 to Dec 4, 2026.
Categories are assigned here, since the event files don't carry one.

Usage:
    pip install matplotlib
    python3 scripts/annual-report-2026-events-chart.py
"""

from collections import Counter
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

NET, TECH, CAREER, COMM = "Networking & social", "Technical learning", "Career & panels", "Community & outreach"
COLORS = {NET: "#1f60c4", TECH: "#e07b2e", CAREER: "#2a9d8f", COMM: "#b04a9a"}
ORDER = [NET, TECH, CAREER, COMM]

# (file in src/content/meetups/2026, category)
EVENTS = [
    ("20260115_event.md", NET),  # New Year, New Connections Social
    ("20260131_event.md", TECH),  # AI assisted coding
    ("20260213_event.md", NET),  # Byte and Bite
    ("20260311_nextflow.md", TECH),  # nf-core Hackathon
    ("20260316_event.md", NET),  # Byte and Bite
    ("20260402_event.md", TECH),  # Single Cell Basics workshop
    ("20260421_event.md", CAREER),  # Networking Without the Ick
    ("20260424_event.md", NET),  # Bits & Brews
    ("20260529_event.md", NET),  # Byte and Bite
    ("20260604_event.md", NET),  # Festival of Genomics networking session
    ("20260609_event.md", CAREER),  # Take Up Space (Joanna Ghayad)
    ("20260629_event.md", COMM),  # Lightning Talks with BCBB (Liyang: community, not technical)
    ("20260729_event.md", NET),  # Byte and Bite
    ("20260823_family-day-danehy-park.md", COMM),  # Family Day
    ("20260825_invisible-women-book-club.md", COMM),  # Book club
    ("20260908_event.md", NET),  # Byte and Bite
    ("20260925_llm-literacy-part1.md", TECH),  # LLM Literacy 1
    ("20261001_fall-fundraiser-2026.md", CAREER),  # Fall Fundraiser panel
    ("20261002_llm-literacy-part2.md", TECH),
    ("20261004_cambridge-science-carnival.md", COMM),
    ("20261009_llm-literacy-part3.md", TECH),
    ("20261016_llm-literacy-part4.md", TECH),
    ("20261017_return-to-work-panel.md", CAREER),
    ("20261106_byteandbite.md", NET),
    ("20261118_sprout-informatics-ama.md", CAREER),
    ("20261204_byteandbite.md", NET),  # Byte & Bite at Women's HealthX
]

ROOT = Path(__file__).resolve().parent.parent
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def main() -> None:
    meetups = ROOT / "src/content/meetups/2026"
    missing = [f for f, _ in EVENTS if not (meetups / f).exists()]
    assert not missing, f"event files not found: {missing}"

    counts = Counter((int(f[4:6]) - 1, cat) for f, cat in EVENTS)
    totals = [sum(counts[(m, c)] for c in ORDER) for m in range(12)]

    fig, ax = plt.subplots(figsize=(10.24, 5.25), dpi=200)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.72, bottom=0.12)
    bottoms = [0] * 12
    for cat in ORDER:
        vals = [counts[(m, cat)] for m in range(12)]
        ax.bar(range(12), vals, bottom=bottoms, width=0.62, color=COLORS[cat],
               edgecolor="white", linewidth=2, label=cat)
        bottoms = [b + v for b, v in zip(bottoms, vals)]
    for m, t in enumerate(totals):
        ax.text(m, t + 0.12, str(t), ha="center", va="bottom", fontsize=13, fontweight="bold", color="#222")

    peak = max(range(12), key=lambda m: totals[m])
    ax.annotate("Fall Fundraiser and\nLLM Literacy series", xy=(peak - 0.2, totals[peak] + 0.45),
                xytext=(peak - 1.0, totals[peak] + 0.45), ha="right", va="center",
                fontsize=12, color="#666", arrowprops=dict(arrowstyle="-", color="#999", lw=1))

    ax.set_xticks(range(12), MONTHS, fontsize=13)
    ax.set_yticks([])
    ax.set_ylim(0, max(totals) + 1)
    ax.set_xlim(-0.7, 11.7)
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    ax.spines["bottom"].set_color("#ccc")
    ax.tick_params(axis="x", length=0)

    fig.text(0.02, 0.95, f"{sum(totals)} events in 2026, with something on the calendar every month",
             fontsize=17, fontweight="bold", color="#222")
    fig.text(0.02, 0.885, "BWIB events by month and type", fontsize=13, color="#666")
    fig.legend(*ax.get_legend_handles_labels(), loc="upper left", bbox_to_anchor=(0.01, 0.86), ncol=4,
               frameon=False, fontsize=13, handlelength=1, handleheight=1, columnspacing=2.2)
    fig.text(0.02, 0.025, "Source: BWIB events list, Jan 15 to Dec 4, 2026. Byte and Bite meetups (7) are counted "
             "under Networking & social.", fontsize=10.5, color="#666")

    out = ROOT / "public/annual-report/2026/events-by-month.png"
    fig.savefig(out, facecolor="white")
    print(out, dict(zip(MONTHS, totals)))


if __name__ == "__main__":
    main()
