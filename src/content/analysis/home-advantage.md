---
title: Is home advantage shrinking? Europe's top 5 leagues, 2016/17 to 2026/27
kicker: 02 · Top five leagues · 2016/17–2026/27
question: Is home advantage shrinking this season compared with the last ten?
summary: Home advantage stepped down after COVID, but 2026/27 looks like a normal recent season.
headline: Home advantage stepped down after COVID, but 2026/27 looks like a normal recent season.
method: 55 CSVs loaded into DuckDB and cleaned in SQL; CTEs, CASE WHEN, GROUPING SETS, window functions (rolling 3-season average, LAG, RANK); 95% confidence intervals and a two-proportion z-test written in SQL. Python only fetches files, runs the SQL and draws charts.
tools: SQL, DuckDB, Python
dataNote: football-data.co.uk, 18,545 matches; 2026/27 to 3 Dec.
dataUrl: https://www.football-data.co.uk/
dataLink: football-data.co.uk
codeUrl: https://github.com/mickson-ui/football-analysis/tree/main/home-advantage
caveats: 99–141 matches per league so far; five leagues tested at once; a fall in home advantage doesn't prove a cause.
dateLabel: Dec 2026
stat: '−2.71 pts'
statLabel: home win rate, post- vs pre-COVID
datePublished: '2026-12'
tags:
  - SQL
  - DuckDB
  - Python
keyNumbers:
  - label: Home win rate, then and later
    value: Top-5 home win rate fell from 46.24% (2016/17–2018/19) to 43.53% (2021/22–2025/26), z = −3.17, p = 0.0015.
  - label: 2026/27 to date
    value: '44.90% home wins (608 matches, 95% CI 40.9%–48.9%) vs 44.52% baseline (p = 0.851). Home minus away points per game 0.390 vs 10-season average 0.392.'
  - label: Empty stadiums, 2020/21
    value: 'Home win rate 39.87%, points gap 0.156, about a third of the pre-COVID 0.508.'
  - label: This season, by league
    value: 'La Liga smallest edge (0.213 PPG gap, 41.13% home wins), Bundesliga biggest (0.606, 48.48%); none significantly different from its own baseline yet (all p > 0.2).'
dataLabel: published
figures:
  - src: analysis/home-advantage/ppg-gap-by-league.png
    alt: Line chart of home points per game minus away points per game for Europe’s top five leagues from 2016/17 to 2026/27. A grey band marks empty stadiums in 2020/21, and a yellow band marks 2026/27 to date.
    caption: 'Home minus away points per game by league, 2020/21 shaded. Source: football-data.co.uk.'
    hero: true
  - src: analysis/home-advantage/season-vs-baseline.png
    alt: Grouped bar chart of home minus away points per game in 2026/27 against each league’s baseline. La Liga’s season bar is the shortest. The Bundesliga’s is the longest.
    caption: 'This season vs baseline by league. Source: football-data.co.uk.'
  - src: analysis/home-advantage/home-win-rate-intervals.png
    alt: Home win rate in 2026/27 with a 95 percent confidence interval for each of the top five leagues and the pooled total of 608 matches. A red tick marks each baseline.
    caption: 'Home win rate with 95% CI. Source: football-data.co.uk.'
order: 2
draft: false
---
