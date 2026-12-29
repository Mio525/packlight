# Packlight

**Can you use what’s in the box tonight?** A bilingual, offline food parcel planner for volunteers packing during blackouts.

[Try Packlight](https://mio525.github.io/packlight/) · [Volunteer pilot sheet](PILOT.md) · [Read the demo](transcript.txt)

HackTheCure 2026 · Nutrition & Food Security and Environmental Development · Solo entry

![Example shift in Packlight](preview.png)

## A 45-second test

1. Select **Load example** and confirm. There are 24 requests and 24 units in each category. Only 10 of the 12 people without tools can use the available proteins. The result is **22/24**.
2. Increase **Bean pouch** from 10 to 12. The plan reaches **24/24**. Two tins remain.
3. Turn on **Simulate a kitchen outage**. Four requests move to the group with openers. The dry rice is still there but nobody can cook it. Coverage falls to **20/24**.
4. Increase **Crispbread** from 20 to 24. Open the packing list. The 24 sets now require no stove. Check batches, print, or switch to Ukrainian.

All counts are fictional. A parcel here is a supplemental set of three items. The number does not measure nutritional adequacy, meals delivered, people fed, waste prevented or a health outcome.

## Why the package matters

[World Central Kitchen](https://wck.org/news/ukraine-wck-prepares-to-feed-communities-through-winter-of-war/) describes how damage to power and water systems in Ukraine can interrupt cooking across whole neighborhoods. The [World Food Programme](https://www.wfp.org/countries/ukraine) distributes both food kits and ready-to-eat rations. Equipment also matters outside an outage. [Rhode Island Community Food Bank](https://rifoodbank.org/additional-programs/) describes its easy-open To-Go Bags, and [Gleaners’ pantry manual, p. 37](https://www.indyhunger.org/wp-content/uploads/2025/02/Manual-of-Best-Practices-2025-Online-Version.pdf#page=37) discusses pop-top cans and openers. These sources document a need. None is a partner or has evaluated Packlight.

Existing tools such as [HELM](https://humanitariansoftware.com/food-banks/) support warehouse stock and kit assembly. Packlight focuses on one smaller decision at the table. It matches package requirements to equipment, shows what a sudden loss of cooking access changes, and calculates the smallest easy-open donation that closes every gap under the model. Volunteers can use a phone without a warehouse account, generator or live network after setup.

## Method

The volunteer enters anonymous counts for three nested equipment levels. Each level includes the previous one.

| Level | Available equipment | Additional food this permits |
|---|---|---|
| 0 | No tools | Hand-open food ready to eat as sold |
| 1 | Can opener | Ready-to-eat tins that require an opener |
| 2 | Opener, working stove, cookware and safe water | Items requiring cooking, such as dry rice |

One unopened, shelf-stable unit fills one category. A pack requires one staple, one protein and one fruit or vegetable. The volunteer must select appropriate units and confirm preparation instructions. For other equipment combinations use a conservative lower level and review manually. The outage switch assumes opener access remains. It resets on reload. Locally entered names stay in their original language.

**Allocation.** Start with the least equipped group and make as many complete sets as possible. Take the highest compatible equipment level first within each category. For each group, available stock of every category is the sum compatible with that group minus the same number of previously packed sets. A set for an earlier group can replace a later set without reducing the total because later groups can use everything the earlier group can. Conversely, if an earlier group cannot be filled, at least one category has reached its limit for that group. Induction over these three groups gives a maximum count, with priority to people with fewer options. This priority is a design choice, never a decision about who deserves aid.

**Restock.** For each category, count the cumulative demand through each equipment level and subtract all stock usable at that level. The largest positive gap is a lower bound on additional units. Adding that many hand-open, ready-to-eat units satisfies every cumulative constraint simultaneously. The result minimizes unit count, not price. A volunteer should explore swaps and recipients’ choices first.

## How much does order matter?

The comparison takes the first usable product in each category in shelf order. It skips requests it cannot fill without consuming stock. The on-screen comparison starts with kitchens, then opener users, then people without tools. That is a **worst case** for the example. To expose this sensitivity, the script checks all 720 permutations of six stock rows and all six group orders.

| Example outcome | First compatible item | Packlight |
|---|---:|---:|
| Minimum | 12 | 22 |
| Mean | 17.875 | 22 |
| Maximum | 22 | 22 |

First fit also reached 22 in 1,530 of 4,320 permutations. The permutations are equally weighted by design. They do not estimate what pantries usually do. No field pilot has been run. See [the proposed pilot](PILOT.md).

## Run and verify

Open `index.html` directly from an extracted copy, or serve this directory using `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. No build or API key. For cached use on the web, open the HTTPS site once, wait for **Offline ready**, disconnect, and reload. Browsers may evict storage. Print a backup. A shared browser can retain stock entries and counts. Use **Start empty** after a shift. No personal data is needed. Hosting providers may log requests.

Run the dependency-free checks with Node.js.

```sh
node test.cjs
node sensitivity.cjs
```

The first test independently enumerates feasible assignments for 512 binary stock patterns × 27 demand patterns (0–2 requests per level). All 13,824 cases matched the optimum. It also checks inventory conservation, equipment compatibility and minimal restocking. The second reproduces the comparison above. Chrome checks covered stock editing, both languages, mobile widths, offline reload, printing and the example. Real distribution conditions, nutrition, accessibility with assistive devices and physical stock handling remain unverified.

## Credits and limits

Built from scratch during HackTheCure, starting December 29, 2026. One human entrant requested an automated competition project and approved the solo entry and tracks. OpenAI Codex developed the concept, researched sources, wrote the code, designed the interface and illustration, drafted the Ukrainian and English text, ran the tests and produced the submission materials. The video uses synthetic narration from OpenAI Sound and real interface captures. No AI service runs in the planner. The local [Onest font](Onest-LICENSE.txt) is distributed under the SIL Open Font License.

Use human review for allergies, diet, quantity, storage, food safety and cultural fit. Never treat an unfilled request as a reason to refuse aid.
