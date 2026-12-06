---
title: Czech First League xG over/under-performance, 2026/27
kicker: 01 · Czech First League · 2026/27
question: Which Czech top-flight teams are scoring/conceding more or fewer goals than their chances (xG) were worth?
summary: Mladá Boleslav are 3rd with 31 points, but their chances were worth 16.83 expected points (xPts), which would put them about 13th.
headline: Mladá Boleslav are 3rd with 31 points, but their chances were worth 16.83 expected points (xPts), which would put them about 13th. They conceded 17 goals from 30.62 xGA and scored 26 from 21.56 xG.
method: xG gives each shot a goal probability; compare G vs xG (attack), GA vs xGA (defence), points vs xPts. Data cleaned and sanity-checked in pandas (16 teams, points = 3W + D, goals for = goals against league-wide).
tools: Python, pandas, matplotlib
dataNote: xgEdge, 16 matches per team, to 4 Dec 2026.
dataUrl: https://xg-edge.com/czech-first-league/table
dataLink: xgEdge Czech First League table
codeUrl: https://github.com/mickson-ui/football-analysis/tree/main/czech-league-xg
caveats: Small sample (16 matches); league-wide 361 goals vs 381.57 xG, so this provider's xG runs high for the league; another provider (predictstats) gives somewhat different xG. Treat gaps as flags, not verdicts.
dateLabel: Dec 2026
stat: '+14.17'
statLabel: Mladá Boleslav points above xPts
datePublished: '2026-12'
tags:
  - Python
  - pandas
  - matplotlib
keyNumbers:
  - label: Mladá Boleslav, points
    value: 31 points, 3rd. Chances worth 16.83 xPts, about 13th.
  - label: Mladá Boleslav, goals
    value: Scored 26 from 21.56 xG. Conceded 17 from 30.62 xGA.
  - label: Biggest finishing shortfall
    value: Jablonec scored 18 from 25.18 xG (−7.18).
  - label: Slavia Praha
    value: Top of the table (40 pts) and xPts (36.52). Best xG (37.09) and xGA (13.78).
dataLabel: published
figures:
  - src: analysis/czech-league-xg/points-minus-xpts.png
    alt: Diverging bar chart of points minus expected points for Czech First League teams in 2026/27. Mladá Boleslav’s bar is the longest on the side of more points than their chances were worth. Plzeň are on the other side.
    caption: 'Points minus xPts. Source: xgEdge.'
    hero: true
  - src: analysis/czech-league-xg/goals-vs-xg.png
    alt: Scatter plot of goals scored against expected goals for Czech First League teams in 2026/27. A dashed line marks goals equal to xG. Teams above the line scored more than their chances suggest.
    caption: 'Goals vs xG. Above the line means scoring more than chances suggest. Source: xgEdge.'
  - src: analysis/czech-league-xg/goals-minus-xg.png
    alt: Diverging bar chart of goals minus expected goals for Czech First League teams in 2026/27. Green bars are teams scoring more than their chances suggest. Jablonec have the longest shortfall.
    caption: 'Attack: G − xG. Source: xgEdge.'
  - src: analysis/czech-league-xg/goals-against-minus-xga.png
    alt: Diverging bar chart of goals against minus expected goals against for Czech First League teams in 2026/27. Negative bars mean conceding fewer goals than the chances allowed. Mladá Boleslav’s bar is the longest on that side.
    caption: 'Defence: GA − xGA, negative is good. Source: xgEdge.'
order: 1
draft: false
---

Plzeň are 6th on 24 points but 2nd on xPts (29.52), conceding 23 against 19.05 xGA: under-rewarded.

Finishing droughts: Jablonec scored 18 from 25.18 xG (−7.18), the biggest shortfall; then Pardubice (−6.35), Baník Ostrava (−6.06), Bohemians (−5.04).

Slavia Praha top the table (40 pts) and xPts (36.52), have the best xG (37.09) and xGA (13.78), and still beat their xG by 3.91. Genuinely strong.
