---
title: "Smoke Doesn't Stay Where It Burns"
date: "2026-12-03"
tags: ["climate", "wildfire", "smoke", "policy", "tool", "labor", "adaptation"]
excerpt: "The heat typology tool now includes wildfire smoke. The same three types of change show up, but in very different places than they do for heat."
series_slug: "heat"
series_order: 5
---

*The heat typology tool now includes wildfire smoke. The same three types of change show up, but in very different places than they do for heat.*

---

The first post in this series described heat as a starting point, and said the same lens would extend to wildfire, flood, and drought. Four posts later, the tool has a second hazard: wildfire smoke, for every county in the country, from 2011 through 2025.

Smoke is a good test of whether the framework travels, because it breaks an assumption under most hazard mapping. Heat is local; a county's heat depends on where the county is. Smoke depends on where the fire is and which way the wind blew for the next few days. It can arrive from a thousand miles away and settle over people with no connection to the fire at all, which makes it a hard case for a typology built on how conditions change in a place over time, and also an interesting one.

---

## Measured, not projected

One difference between the two hazards is worth being clear about before getting to any numbers.

The heat layer is a **projection**. It compares a 1990–2020 baseline against modeled conditions for 2040–2069 under a mid-high emissions scenario, so it describes what's expected.

The smoke layer is a **measurement**. It compares 2011–2015 against 2021–2025 using satellite analyses of smoke plumes: where smoke actually was, over whose houses, on which days. It describes what already happened.

Both appear on the same map in the same three colors, which can make them look more alike than they are. A projection carries model uncertainty, and a measurement carries a different kind. The tool labels each layer with its basis for that reason. The smoke layer makes the narrower and more concrete claim of the two: not where smoke is going, but where it has been.

The exposure method underneath is one I built with Brooke Lappe for the San Francisco Fed in 2022, and extended with CDC colleagues in a paper the following year. What's new here is the typology on top of it, and eleven years of data those papers didn't have, including 2023.

---

## New York County: smoke as a new arrival

From 2011 through 2015, the typical New York City resident spent about **three days** under heavy smoke. That's three days across all five years, not three a year, and several of those years had none at all.

In 2023 alone, it was **fourteen days**.

The tool reads New York County as leaning toward shock, which fits. Shock is the framework's term for a hazard arriving somewhere it hadn't been: high recent exposure on top of a base near zero, without the yearly pattern that would suggest it's settled in. It's the smoke version of Clackamas County in the 2021 heat dome, where the trouble wasn't an overwhelmed system so much as the lack of one.

Most people remember June 7, 2023, when the sky over Manhattan turned orange. The night before and into that morning, New York had [ranked as the most polluted major city in the world](https://www.bloomberg.com/news/articles/2023-06-07/new-york-has-world-s-worst-air-pollution-as-canada-wildfires-rage) on IQAir's live rankings. The data shows that day at maximum density, but it also shows something the memory of one bad week leaves out. The fourteen heavy-smoke days of 2023 ran from May 10 to October 1: four in May, five in June, two in July, two in August, and one in October. It was less a single bad week than a smoky season with one very bad week in it.

That difference matters for what a place needs to build. A one-week emergency calls for an emergency response: alerts, masks, and temporary shelter for people who can't stay inside. A season calls for changes to buildings, like filtration in schools, ventilation standards in rental housing, and upgraded heating and cooling systems in the places where people who can't leave spend their days. The first is a plan, and the second is a capital program that takes years.

The tool's reading of New York should be taken with some care, though. Its three scores are 0.39 shock, 0.31 stress, and 0.30 shift, close to a three-way tie and one of the least confident classifications in the smoke layer. Most counties the tool reads as smoke-shock look like this. That's not necessarily the model failing; a place in the middle of a transition, between smoke as an occasional event and smoke as a regular part of summer, should land somewhere in the middle. A fairer description than "New York is a shock county" is that New York is changing, 2023 is why, and where it settles depends on the next several years.

---

## Missoula County: smoke every season

Missoula County, Montana had heavy smoke in thirteen of the fifteen years on record, including every year in both of the periods the tool compares. The two clear years, 2016 and 2019, fall in between.

The typical Missoula resident went from **31 heavy-smoke days** in 2011–2015 to **67** in 2021–2025. The recurrence measure, the share of years in a period with any heavy smoke, is 1.0 in both, so it has no room to rise.

High exposure per resident that recurs every year is what the framework calls stress, and it puts Missoula in a similar position to Maricopa County with heat. The infrastructure and the awareness already exist; what's changing is the size of the problem they were built for. Missoula's yearly counts show it more clearly than an average: 5, 6, 4, 6, and 10 across the first five years, then 36 in 2021 and 16 in 2024. The quieter years stayed about the same, while the worst years got much worse.

![Heavy-smoke days per year, 2011–2025, for New York, Cook, Missoula and Story counties](/plots/wf-annual-smallmultiples.png)

Seen side by side, the two counties look different even without the scores. New York's chart is mostly flat with one spike, while Missoula's rises and falls every year.

Adapting to stress looks similar for smoke and for heat: not building something for the first time, but stretching what already exists past what it was designed for. The question for a county like Missoula is whether what it has built for a handful of bad days a summer holds up at thirty-six, and whether households that can't retreat to a filtered room at home are the ones its public spaces actually reach.

Smoke adds a wrinkle heat doesn't have. Filtration is expensive and invisible, and unlike air conditioning, there's no way to tell from outside whether a building has it. People generally know where the cooling center is, but a clean-air shelter can look like any other room.

---

## Smoke and outdoor workers in the Midwest

This next result was one I didn't expect.

The tool includes an overlay for smoke exposure among frontline workers, using Census occupation groups that cover natural resources, construction and maintenance, and production, transportation and material moving. These are people who work outdoors, or indoors in buildings without the ventilation to keep smoke out. Counties in the top quarter on both frontline-worker share and heavy-smoke exposure add up to **164 counties, with 3.6 million residents and roughly 1.3 million of those workers**.

About four out of five of them are outside the West: in Iowa (29 counties), Wisconsin (24), Nebraska (15), Minnesota (14), Idaho (13), Michigan (11), and Missouri (10).

![Map of the 164 counties in the top quartile on both heavy-smoke exposure and frontline-worker share](/plots/wf-map-frontline.png)

This is the northern farm and manufacturing belt, and it shows up for reasons that have nothing to do with being near a fire. It sits under the path Canadian smoke takes when it drifts south, as it did in 2021 and again in 2023, and its workforce is concentrated in jobs that can't move indoors when the smoke arrives. Story County, Iowa went from 5 heavy-smoke days in 2011 to 27 in 2021 and 13 in 2023. Dodge County, Wisconsin went from 15 across all of 2011–2015 to 49 across 2021–2025.

The West is in the list too, with Idaho, Montana, eastern Washington, and part of Oregon making up about a fifth of the total. Those counties aren't a surprise; the rest are.

Few of these places think of themselves as wildfire country, and most don't include wildfire in their hazard mitigation plans, since they don't have wildfires. What they have is smoke from someone else's fire, a few days downwind, often during planting and harvest.

---

## Where the heat findings don't carry over

[Post 4](/lab/posts/2026-07-01-who-cant-afford-to-adapt) found that heat stress and social vulnerability are related: the heat-stress score correlates +0.43 with social vulnerability and −0.36 with community resilience. The most exposed counties tend to be the least equipped, which is what makes "double burden" a meaningful category rather than just an overlap, and why the Gulf South stands out.

**That relationship doesn't show up for smoke.** The correlation between frontline-worker share and heavy-smoke exposure is −0.04, which is effectively zero.

![Two scatter plots: heat stress against social vulnerability shows a clear positive slope; smoke exposure against frontline-worker share shows none](/plots/wf-scatter-contrast.png)

It would be easy, and wrong, to rerun the Post 4 argument with smoke swapped in. The 164 counties above are places where two conditions happen to overlap. They aren't evidence that smoke systematically lands on working-class counties, because it doesn't. Smoke goes where the wind takes it, regardless of who lives or works there.

That null finding still belongs in the series, because it says something about what kind of hazard smoke is. Heat exposure is durable; a place is hot for reasons that persist, and the same history that made a place hot often made it poor. Smoke exposure depends on weather and shifts from year to year. The equity question doesn't go away, but it changes. With heat, the question is which places are stuck. With smoke, it's who was working outside, and who had somewhere with filtered air to go, on the days the smoke came through.

Oregon offers one answer to the first part of that question. Oregon OSHA adopted a [permanent wildfire smoke rule](https://osha.oregon.gov/rules/final/Pages/division-2.aspx) in May 2022, effective that July, covering public and private employers. Once fine-particle pollution reaches an Air Quality Index of 101, the level considered unhealthy for sensitive groups, employers have to track air quality, train workers on the risks, and make N95-type respirators available. At an AQI of 251, wearing them becomes required, and above 500, employers need a full respiratory protection program with fit testing. Workers inside enclosed buildings or vehicles with filtered air are exempt. Only three states, Oregon, Washington, and California, have rules like this, all of them in the West. Of the 164 high-exposure, high-frontline counties above, only eight are in those states.

---

## Limits of the smoke layer

There are three limits worth stating plainly.

**The classification depends on the time period.** The tool compares 2011–2015 against 2021–2025. If the recent period were 2017–2021 instead, the period the published work used and the five years with the highest national smoke burden on record, New York would read as shift rather than shock. Using the most recent five years is a reasonable default and it's what the tool uses, but no county simply *is* a type. It reads as a type for a stated period, and it seems better to say so up front.

**Confidence is lower than for heat, and lowest where the story is most interesting.** Roughly three-quarters of the counties the tool reads as smoke-shock have little separation between their top two scores. Changes in smoke exposure are more ambiguous than heat trends usually are, and the tool now shows that ambiguity instead of hiding it behind a confident color.

**219 counties get no smoke type at all.** Most are in Texas, Florida, and Louisiana, and they simply haven't had much heavy smoke, less than one day a year across the last five years. An earlier version of this layer classified them anyway, with high confidence, which was a mistake. They now show up as what they are: places this hazard hasn't reached.

---

## What's next

The smoke layer is measured and the heat layer is projected, and closing that gap is an obvious next step. Smoke projections exist, and the framework would be stronger with both hazards on the same footing.

The nearer topic is labor. Heat and smoke reach many of the same people from different directions: the worker outside in the heat of the day, and the worker outside on the day the smoke arrives. They're often the same person, and in most of the country no single rule covers both. That's the next post.

The [tool](/lab/heat) now has a hazard switcher, so you can look at heat and smoke for the same counties and see how often they give different answers.

---
*Data sources: NOAA Hazard Mapping System smoke plume analyses, daily county population-weighted density, 2010–2025. Lappe, Brooke, and Jason Vargo. 2022. "Disruptions from Wildfire Smoke: Vulnerabilities in Local Economies and Disadvantaged Communities in the U.S." Federal Reserve Bank of San Francisco Community Development Research Brief 2022-06. Frontline worker occupation groups from U.S. Census Bureau American Community Survey 5-year estimates, 2019, table C24050. Social vulnerability and community resilience scores from FEMA National Risk Index. Oregon OSHA, OAR 437-002-1081 and 437-004-9791, Protection from Wildfire Smoke (Admin. Order 4-2022, effective July 1, 2022). Bloomberg, June 7, 2023, on IQAir rankings. Heavy-smoke days are county-days on which the population-weighted mean plume density reached the heaviest HMS category; that threshold reproduces the +350% increase in heavy smoke person-days reported in the 2022 brief to within ten percentage points.*

*The national distribution is 27% shock, 25% stress, 48% shift across the 2,880 counties with enough smoke to classify.*
