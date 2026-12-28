# Financial model and calculation audit

29 December 2026. Every amount is a planning assumption. None is a quotation, an approved budget, a commitment or actual spending. The rules are in `lib/value.ts`, `lib/growth.ts`, `lib/scenario.ts` and `lib/whatif.ts`, and the tests recalculate the results below.

## 1. Four separate models. Never add them together

| Model | Period | Where it appears |
|---|---|---|
| Pilot feasibility | 12 weeks, six schools, two kits | Overview, What-if, Decisions and Governance |
| Expanded programme | One year, any number of schools | What-if: hubs and kits |
| Lifecycle | Five years, for each school or each use | What-if: sharing or owning; cost of each use |
| Hypothetical scale | 1,500 schools, invented results | The labelled simulation only |

An earlier scenario with 12 schools is kept under *Archived scenario*. Its RM13,500 equal-cost point holds only there. In that scenario downtime is taken off the 30 weeks.

## 2. The pilot

| Line | RM |
|---|---:|
| Two specialist shared kits | 10,000 |
| KitDirect | 3,000 |
| Consumables | 1,200 |
| Platform and technical support | 3,000 |
| Teacher orientation | 3,000 |
| Operator and logistics (6,000 coordination, 4,000 transport) | 10,000 |
| Maintenance and repair | 2,000 |
| Independent evaluation | 7,000 |
| Contingency | 5,800 |
| **Planned spending** | **45,000** |
| Conditional reserve, not spending | 5,000 |
| **Proposed ceiling** | **50,000** |

| Unit cost | At RM45,000 | At RM50,000 |
|---|---:|---:|
| Each of 180 students | RM250.00 | RM277.78 |
| Each of six completed loans | RM7,500.00 | RM8,333.33 |

Planned direct operating cost: (10,000 + 2,000) ÷ 6 = **RM2,000** for each loan. It leaves out kits, training, evaluation and the platform. Repair is counted under maintenance only.

**Capacity.** 12 weeks × 90% = 10.8 weeks, so each kit makes three whole three-week loans, and two kits make six. Delivery, collection, checks and cleaning are inside the 10%, about 1.2 weeks for each kit, and are not taken off again. The three reserve weeks therefore leave about 1.8 weeks for breakdowns and evaluation.

**Gap to settle.** Nine of the 13 readiness items have no funding source: school confirmation, calendar review, curriculum and PBD–ESD validation, asset audit, operator appointment, custodian, storage, approvals, and privacy arrangements. Expert time is not funded either. No in-kind contribution is assumed.

## 3. The RM5.46 million total, reconciled

Path tested: 6, 155, 454, 902, 1,500 schools. It is an arithmetic check of an earlier assumption, **not a recommended schedule**. Rules: 20 schools and three kits for each hub; RM5,000 a kit; RM18,000 of service for each hub a year; kit maintenance 10% a year; RM500 basic pack once for each school; RM200 of consumables for each school a year; five-year kit life.

| Year | Schools | New | Hubs | Existing kits | New kits | Kits bought | Service | Maintenance | Basic packs | Consumables | Year total | Cumulative |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6 | 6 | 1 | 0 | 3 | 15,000 | 18,000 | 1,500 | 3,000 | 1,200 | 38,700 | 38,700 |
| 2 | 155 | 149 | 8 | 3 | 21 | 105,000 | 144,000 | 12,000 | 74,500 | 31,000 | 366,500 | 405,200 |
| 3 | 454 | 299 | 23 | 24 | 45 | 225,000 | 414,000 | 34,500 | 149,500 | 90,800 | 913,800 | 1,319,000 |
| 4 | 902 | 448 | 46 | 69 | 69 | 345,000 | 828,000 | 69,000 | 224,000 | 180,400 | 1,646,400 | 2,965,400 |
| 5 | 1,500 | 598 | 75 | 138 | 87 | 435,000 | 1,350,000 | 112,500 | 299,000 | 300,000 | 2,496,500 | 5,461,900 |
| **Total** | | | **153** | | **225** | **1,125,000** | **2,754,000** | **229,500** | **750,000** | **603,400** | **5,461,900** | |

| Step | RM |
|---|---:|
| Kits and service (the owner's simplified subtotal) | 3,879,000 |
| Kit maintenance: 459 kit-years × RM500 | 229,500 |
| Basic packs: 1,500 × RM500 | 750,000 |
| Consumables: 3,017 school-years × RM200 | 603,400 |
| **Total, reproduced exactly** | **5,461,900** |

- Existing kits are never bought again. No kit reaches the end of its five-year life inside the period, so replacement is RM0.
- School-owned on the same unit costs: 1,500 × RM5,500 + 3,017 × RM700 = **RM10,361,900**.
- Year 1 is a full year with three kits. It is not the pilot, which has two kits, 12 weeks and its own budget.
- Not included: training, evaluation, platform, inflation, storage, insurance, loss, and teachers' or officers' time.

## 4. Larger service, one year

Hubs = schools ÷ schools for each hub, rounded up. Kits = hubs × kits for each hub. Loans = kits × (30 usable weeks ÷ 3). At 1,500 schools: 75 hubs, 225 kits, 2,250 possible loans, 66.7% planned use, RM1,125,000 of kits and RM1,350,000 of service a year.

**Correction made.** Until 29 December the model took 10% downtime off 30 weeks that were already called usable, which gave 2,025 loans and 71.1% use. It now gives 2,250. In the invented simulation, 1,440 loans made is therefore 64.0% of capacity.

## 5. Weak points a panel could press

- **School-owned looks cheaper than it is.** The model counts no staff time for a school that looks after its own kit, but counts RM18,000 a hub for sharing.
- **A five-year kit life favours a five-year window.** Replacement of the first kits falls just after it. Over ten years at 1,500 schools: owning RM26,250,000, sharing RM20,625,000.
- **Model C has no quotation.** RM2,000 for each school is an adjustable guess and should not be used to rank providers.
- **RM18,000 a hub is untested.** Sharing stops being cheaper above RM25,500 at 20 schools a hub, or below 15 schools a hub.
