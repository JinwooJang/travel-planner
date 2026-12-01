// Trips (projects): v1 plans move into the first trip, a new trip has its own plans and region packs, switch / edit / delete.
import { start, check, nodes, openPlan, rightClickMap } from "./_setup.mjs";
const v1 = { date: "2026-10-15", planId: "pOld", plans: { pOld: { name: "옛 플랜", pts: [{ id: 1, ll: [58.4, 23.6], name: "무스카트", stay: { mode: "dur", min: 30 } }], updated: 5 } } };
const { page: p, finish } = await start(v1);
const stored = () => p.evaluate(() => JSON.parse(localStorage.getItem("omanGmaps.v1")));
const trips = async () => Object.values((await stored()).trips);
const tripOpts = () => p.$$eval("#tripSel option", e => e.map(o => o.textContent));
const pins = () => p.$$eval("#map .gm.poi", e => e.length);

// migration from v1
let S = await stored(), T = await trips();
check(T.length === 1 && T[0].name === "오만 로드트립" && T[0].regions.join() === "oman", "v1 plans become one trip '오만 로드트립' (oman pack)");
check(!("plans" in S) && !("planId" in S), "old top-level plans are moved, not copied");
check(Object.values(T[0].plans).some(pl => pl.name === "옛 플랜") && Object.keys(T[0].plans).length === 6, "old plan kept, built-in courses added as plans");
check((await tripOpts()).join("|") === "오만 로드트립" && await p.isVisible("#tripNewBtn") && await p.isVisible("#tripEditBtn"), "trip picker lists the trip; '+ 새 여행' and '설정·삭제' buttons are visible");
await openPlan(p, "옛 플랜");
check((await nodes(p)).join() === "무스카트", "old plan opens with its point");
await p.click("#poiBtn"); await p.waitForTimeout(100);
check(await pins() === 88, "Oman trip shows the 88 mainland attractions only");
check((await p.$$("#days .chip.view")).length === 5, "Oman trip offers the built-in courses");

// new trip: Musandam only
await p.click("#tripNewBtn"); await p.waitForTimeout(100);
check(await p.isVisible("#tripPanel") && (await p.textContent("#tripTitle")) === "새 여행", "'+ 새 여행' opens the trip form");
await p.fill("#tripName", " ");
await p.click("#tripSave"); await p.waitForTimeout(100);
check(await p.isVisible("#tripErr") && (await p.textContent("#tripErr")).includes("이름"), "a trip needs a name");
await p.fill("#tripName", "무산담 캠핑");
await p.check('#tripRegions input[value="musandam"]');
await p.click("#tripSave"); await p.waitForTimeout(500);
check(await p.isHidden("#tripPanel"), "form closes after creating");
check((await tripOpts()).length === 2 && (await tripOpts())[1].startsWith("무산담 캠핑") && await p.$eval("#tripSel", s => s.options[s.selectedIndex].textContent.startsWith("무산담 캠핑")), "new trip is listed and open");
check((await p.$$("#days .chip.view")).length === 0 && !!(await p.$('#days [data-plan][aria-pressed="true"]')), "Musandam trip: no built-in courses, planning mode");
check((await p.$$eval("#planSel option", e => e.map(o => o.textContent))).filter(t => !t.startsWith("+")).length === 1 && (await nodes(p)).length === 0, "new trip starts with one empty plan");
check(await pins() === 5 && (await p.textContent("#poiCount")).trim() === "5", "Musandam trip shows only the 5 Musandam attractions");
check((await p.textContent("#sub")).includes("무산담"), "subtitle names the region");
await rightClickMap(p, 26.18, 56.24); await p.click(".ctxmenu .cx-i.primary"); await p.waitForTimeout(300);
check((await nodes(p)).length === 1, "points can be added in the new trip");

// switching back keeps the trips apart
const oman = (await trips()).find(t => t.name === "오만 로드트립");
const omanId = Object.entries((await stored()).trips).find(([, t]) => t.name === "오만 로드트립")[0];
await p.selectOption("#tripSel", omanId); await p.waitForTimeout(400);
check((await nodes(p)).join() === "무스카트" && await pins() === 88, "back in the Oman trip: its own plan and attractions");
check(Object.keys(oman.plans).length === 6, "the Oman trip got no Musandam plan");

// edit: rename + status, survives a reload
const musId = Object.entries((await stored()).trips).find(([, t]) => t.name === "무산담 캠핑")[0];
await p.selectOption("#tripSel", musId); await p.waitForTimeout(300);
await p.click("#tripEditBtn"); await p.waitForTimeout(100);
check((await p.textContent("#tripTitle")) === "여행 설정" && await p.inputValue("#tripName") === "무산담 캠핑", "'여행 설정' opens the form filled in");
await p.fill("#tripName", "무산담 캠핑 12월"); await p.selectOption("#tripStatus", "plan");
await p.click("#tripSave"); await p.waitForTimeout(300);
await p.reload(); await p.waitForTimeout(1200);
check(await p.$eval("#tripSel", s => s.options[s.selectedIndex].textContent) === "무산담 캠핑 12월" && (await nodes(p)).length === 1, "rename kept, the open trip and its plan come back after reload");

// view mode: switching allowed, creating / editing hidden
await p.click("#viewBtn"); await p.waitForTimeout(150);
check(await p.isVisible("#tripNewBtn") && await p.isHidden("#tripEditBtn"), "view mode: '+ 새 여행' stays, '설정·삭제' is hidden");
await p.click("#editBtn"); await p.waitForTimeout(150);

// a trip without any pack: plan anywhere in the world
await p.click("#tripNewBtn"); await p.fill("#tripName", "어디든 여행"); await p.click("#tripSave"); await p.waitForTimeout(500);
check(await p.isHidden("#tripPanel") && (await tripOpts()).includes("어디든 여행"), "a trip can be made without choosing any region");
check(await p.isHidden("#poictl") && (await p.textContent("#sub")).includes("지역 제한 없음"), "no pack: no attraction button, subtitle says no region limit");
await rightClickMap(p, 37.5665, 126.978); await p.click(".ctxmenu .cx-i.primary"); await p.waitForTimeout(300);
await rightClickMap(p, 35.1796, 129.0756); await p.click(".ctxmenu .cx-i.primary"); await p.waitForTimeout(500);
check((await nodes(p)).length === 2 && (await p.$$(".tl .leg[data-leg]")).length === 1, "points far from Oman (Seoul → Busan) can be planned");
const km = await p.$eval(".tl .leg[data-leg]", e => +((/([\d,]+)km/.exec(e.textContent) || [])[1] || "0").replace(/,/g, ""));
check(km > 300 && km < 700, `Seoul → Busan estimate is sensible without Oman's road network (${km} km)`);
await p.fill("#pq", "Gyeongbokgung"); await p.click("#psearch button"); await p.waitForTimeout(200);
check(await p.evaluate(() => !window.__text.locationRestriction), "place search is not limited to Oman/UAE");
await p.click("#tripEditBtn"); await p.click("#tripDel"); await p.click("#tripDel"); await p.waitForTimeout(300);
const musId2 = Object.entries((await stored()).trips).find(([, t]) => t.name === "무산담 캠핑 12월")[0];
await p.selectOption("#tripSel", musId2); await p.waitForTimeout(300);

// delete needs a second press; the last trip cannot be deleted
await p.click("#tripEditBtn"); await p.click("#tripDel"); await p.waitForTimeout(80);
check((await p.textContent("#tripDel")).includes("한 번 더"), "delete asks for a second press");
await p.click("#tripDel"); await p.waitForTimeout(400);
check((await trips()).length === 1 && (await tripOpts())[0] === "오만 로드트립", "trip deleted, back to the remaining trip");
await p.click("#tripEditBtn");
check(await p.$eval("#tripDel", b => b.disabled), "the only trip cannot be deleted");
await p.click("#tripCancel");
await finish();
