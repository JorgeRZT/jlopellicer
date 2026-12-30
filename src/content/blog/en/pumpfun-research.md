---
title: Prediction isn't profit, what I learned researching pump.fun
description: A month of collecting data, testing rules and training models on pump.fun tokens. Some models could tell behaviours apart, but I found no stable way to make money.
date: 2026-12-30
draft: false
---

New tokens appear on pump.fun all the time. I wanted to know whether their first seconds say anything about what happens next, and whether that is enough to make money.

My short answer: **some things can be anticipated, but I found no stable way to profit from them**. I stopped the project on December 30, 2026. This is what I tried and what I learned.

This is not investment advice or an invitation to trade.

## The question: is there signal in a token's first seconds?

The research had two separate questions:

1. Can you tell how a token will behave by watching how it starts?
2. Can you buy and sell on that basis and make money after every cost?

At first they sound like the same question. They are not, and that difference sums up the project.

## What pump.fun is, in plain terms

pump.fun is a Solana platform where anyone can launch a token quickly. At first, people buy and sell against a **price curve**: each buy pushes the price up and each sell pushes it down, following a formula.

If a token attracts enough buying, it **graduates** and moves to a conventional token market. Most never get there.

Making token creation easy has consequences: repeated names, creators who sell early and many bots buying in the first moments.

## How the data was collected

I built a program that recorded each new token and its early trades: time, buy or sell, amount, wallet and price. The main source was PumpPortal's data stream, with spot checks against the chain itself.

The project went through several versions between late November and December 30. Recording length, filters and sampling changed. **That means figures from different sections cannot be compared directly**: each one states which data it came from.

It was not all model building. Much of the work was checking that the data said what I thought it said.

## Most tokens die almost immediately

Across 11,521 tokens created between December 8 and 10 and followed for an hour, **70.1% never reached 15 trades**.

A very simple rule already caught many of them: if there were no trades after 10 seconds and the creator had bought very little, the token almost always stayed inactive.

| Rule at 10 seconds | Result |
| --- | --- |
| Tokens discarded | 39.4% |
| Discarded tokens that stayed inactive | 99.16% |
| Active tokens discarded by mistake | 1.1% of active tokens |

Knowing what to ignore was relatively easy. Knowing what to buy was not.

## Rules and strategies: what was tried

I tested many entry and exit ideas. These are some of them:

| Idea | What happened |
| --- | --- |
| Buy after consecutive green candles | Lost money on average |
| Look for more buys than sells | Did not anticipate a rise |
| Copy wallets that had made money before | Did not hold up on new data |
| Look for clues before large rises | Activity anticipated movement, not direction |
| Test 142 exit rules | None clearly beat simply holding |

An exhaustive search over 2,747 tokens evaluated around 1.255 billion combinations. The finalist returned **−7.9% on average** on the data held back for the final exam.

This is one of the main lessons. Try enough combinations and some will look good by chance. **A rule only becomes interesting when it is fixed in advance and tested on data that played no part in choosing it.**

## Models: telling tokens apart, but not profiting

The final models looked at 78 measurements from the first 30 seconds and tried to anticipate behaviour from second 30 to minute 5. They did not try to predict price.

I measured them with **AUC**: 0.5 is random ordering and 1 is perfect ordering. It is neither a success percentage nor a measure of profit.

Results on the test days, for tokens that were still active:

| What it tried to anticipate | Model against the best simple rule |
| --- | --- |
| The creator selling | 0.81 against 0.59 |
| Most buyers holding | 0.88 against 0.71 |
| Mass abandonment | 0.81 against 0.65 |
| Diverse demand | 0.89 against 0.82 |
| Buyers still arriving after 2 minutes | 0.83 against 0.82 |

The first results were promising. The last one shows why comparisons matter: the model barely improved on looking at the token's market size at 30 seconds.

Also:

- The retention estimate was poorly calibrated: its probabilities were not reliable enough.
- Retention could point to inactive tokens. Nobody selling does not mean anyone wants to buy.
- In other experiments, models looking for price rises were right more often than wrong, but losses from their mistakes consumed the gains.
- Convolutional networks and a small Transformer did not improve on the simpler tree-based model.

**Predicting a behaviour does not mean you can turn it into money.**

## From simulation to real money

I tested one strategy with small amounts of real money. The complete log contains 131 closed trades:

| Measure | Average per trade |
| --- | --- |
| Price movement from entry to exit | −0.6% |
| Actual return on SOL spent | −6.5% |

Only about 6% ended positive. The average has considerable uncertainty, with an approximate 95% interval of ±9.5 points. It cannot measure precisely how much the strategy loses, but it provides no evidence that it wins either.

The gap between those two rows matters. Fees, network costs and other execution costs turn an almost flat price into a material loss.

## The data can mislead you too

I found several problems that changed how the results should be read:

- **Wrong prices.** For tokens in a special mode called Mayhem, the stream reported incorrect prices. They made up 34.5% of recorded tokens, so earlier studies had to be reconsidered.
- **Missing trades.** Between seconds 0 and 30, at least a median 48% of each token's SOL volume was missing, according to a check against the curve's reserves.
- **Creators who appeared to hold nothing.** In roughly half the cases with no declared initial buy, the creator had in fact held tokens.
- **Information from the future.** An audit of an early model found data that would not have been available when the decision was made.

A very attractive result can come from a very simple mistake. Check the data before changing the model.

## Why I stopped the project

I stopped it **for lack of evidence that it was a stable way to generate income**. The recording processes were shut down and nothing is left trading.

One validation remained: the frozen models were due to be assessed on December 28 to 31. I did not complete that test. The results above describe the days analysed; they do not guarantee the same results again.

Nor does this mean it is impossible to make money on pump.fun. It means that, with my data, my execution and the ideas I tried, **I found no sufficiently solid edge**.

## Lessons for better research

These are the rules I will take to another project, even outside crypto:

1. Define success before looking at the result.
2. Separate the data used to find ideas from the data used to judge them.
3. Compare every model with a simple rule.
4. Subtract every cost and check real execution.
5. Ask what data is missing and what you could only know later.
6. Do not confuse a predictive metric with an economic edge.
7. Decide when to stop. Testing until something works is not validation.

## Limitations and disclaimer

This is personal research over a short period in a fast-changing market. It includes small samples, incomplete recordings and several technical changes over the course of the project.

Market manipulation was not measured properly. Results for tokens with social links also cannot be extended to every token.

**This is not financial advice.** pump.fun tokens can lose practically all their value. For me, the useful outcome was not a profitable bot, but recognising when I did not have the evidence to keep going.
