// What each car's outlets do after you park, and where Second Look goes in it.
// Years: [from, to, what the outlet does, best place to plug in, how we know, link, extra note]
// 2027 means "still true for the newest one we know of".
const NOW = 2027;
const DOES = {
  cut: ["Goes off with the car", "A good match. The ceiling unit starts watching the moment you turn the car off, and runs on its own backup power for about 7 minutes."],
  door: ["Goes off when you get out", "Works well. The outlet stays on until the driver's door opens or a few minutes pass, and then backup power takes over."],
  timer: ["Stays on for a while", "Works. The unit doesn't wait for the power to go off: it knows you've left when the car is standing still and your keys are gone."],
  on: ["Always on", "Works. The unit knows you've left when the car is standing still and your keys are gone. If the car will sit for more than a week, unplug it so it doesn't drain the battery."],
  mixed: ["Depends which outlet", "This car has some outlets that go off and some that don't. Use the one named here."],
  test: ["Not known yet", "Do the one-minute outlet test below before you choose where to plug in."],
};
const SURE = {
  tested: "We tested it",
  both: "Owner's manual and owners agree",
  clash: "Owners report something different from the manual",
  owners: "Reported by owners",
  manual: "From the owner's manual",
  guess: "Our best guess from similar cars",
  none: "Nothing found yet",
};
const ANY = "Any 12V outlet", KIA = "A 12V outlet, not the front USB port";

const CARS = {
  Acura: { MDX: ["suv3", [[2005, NOW, "cut", ANY, "both", "https://owners.acura.com/utility/download?path=%2Fstatic%2Fpdfs%2F2019%2FMDX%2F2019_MDX_Audio_Operation.pdf"]]] },
  Buick: { Encore: ["suv2", [[2013, 2022, "door", ANY, "manual", "https://contentdelivery.ext.gm.com/content/dam/cope/en_us/public/pdf_assets/active/owners_manuals_browse/2017/17_BUI_Encore_OM_en_US_23389481B_2016OCT31_2p.pdf"]]] },
  Cadillac: { Escalade: ["big", [
    [2005, 2006, "on", ANY, "owners", "https://www.tahoeforum.com/threads/12-volt-charging.530335/", "Based on the Tahoe and Yukon it shares parts with."],
    [2007, 2014, "on", ANY, "guess", "", "Based on the Suburban and Tahoe of those years."],
    [2015, 2020, "mixed", "A center console outlet. The cupholder one can be set to stay on", "manual", "https://loopmein.imgix.net/vehicle-documents/9ffeaf25-57ff-4dc1-9879-d7d966251d65.pdf"],
    [2021, NOW, "door", ANY, "manual", "https://www.cadillac.com/ownercenter/content/dam/gmownercenter/gmna/dynamic/manuals/2021/cadillac/escalade/2021-cadillac-escalade-owners-manual.pdf"]]] },
  Chevrolet: {
    "Express 12 or 15 passenger": ["van", [[2005, NOW, "on", ANY, "manual", "https://contentdelivery.ext.gm.com/content/dam/cope/en_us/public/pdf_assets/active/owners_manuals_browse/2021/21_CHEV_Express_OM_en_US_U_84401538B_2021JAN04_2P.pdf"]]],
    "Suburban or Tahoe": ["big", [
      [2005, 2006, "on", ANY, "owners", "https://www.tahoeforum.com/threads/12-volt-charging.530335/"],
      [2007, 2014, "on", ANY, "both", "https://contentdelivery.ext.gm.com/content/dam/cope/en_us/public/pdf_assets/active/owners_manuals_browse/2011/2k11tahsub6363864795870671586.pdf"],
      [2015, 2020, "mixed", "Test it first. A fuse decides, and it varies", "both", "https://www.tahoeyukonforum.com/threads/rear-power-outlet-drain-battery.112518/"],
      [2021, NOW, "door", ANY, "both", "https://www.tahoeyukonforum.com/threads/2021-tahoe-always-on-usb.133482/"]]] },
  Chrysler: {
    "Pacifica (minivan)": ["mini", [[2017, NOW, "mixed", "The outlet with a key on its cap. A battery on the cap means always on", "manual", "https://vehicleinfo.mopar.com/assets/publications/en-us/Chrysler/2024/Pacifica/5538911_24_RUP_OM_EN_USC_DIGITAL_E1.pdf"]]],
    "Pacifica (2004-2008 crossover)": ["suv3", [[2005, 2008, "mixed", "The dash outlet on the driver's side", "manual", "https://www.scribd.com/doc/77004329/2004-Chrysler-Pacifica-Owners-Manual", "One owner says that side stays on, so test it."]]],
    "Town & Country": ["mini", [[2005, 2016, "mixed", "The outlet with a key on its cap. A battery on the cap means always on", "manual", "https://dezosmanuals.com/wp-content/uploads/2021/09/2012-Chrysler-Town-Country-UG.pdf"]]] },
  Dodge: { "Grand Caravan": ["mini", [[2005, 2020, "mixed", "The outlet with a key on its cap. A battery on the cap means always on", "manual", "https://vehicleinfo.mopar.com/assets/publications/en-us/Dodge/2008/Grand_Caravan/1743.pdf"]]] },
  Ford: {
    "E-350 12 or 15 passenger": ["van", [[2005, 2014, "on", ANY, "owners", "https://community.goodsam.com/discussions/motorhomesforum-board/e350-trickle-charge/3269579"]]],
    Edge: ["suv2", [
      [2007, 2014, "on", ANY, "owners", "https://www.fordedgeforum.com/topic/5642-why-dont-the-12v-powerpoints-turn-off/"],
      [2015, 2024, "cut", "Any 12V outlet or built-in USB port", "tested", "", "We timed a 2021: the outlets went off 2 to 15 seconds after the car. An owner of another year reports a 75-minute timer."]]],
    Explorer: ["suv3", [
      [2005, 2010, "on", ANY, "guess", "", "Based on other Fords of that age."],
      [2011, 2019, "timer", ANY, "owners", "https://www.explorerforum.com/forums/threads/power-outlets-are-they-switched.315325/page-3", "Usually 10 to 75 minutes."],
      [2020, NOW, "timer", ANY, "owners", "https://www.explorerforum.com/forums/threads/2020-forscan-discussion.481800/page-18", "Usually 60 to 75 minutes."]]],
    Fusion: ["sedan", [
      [2006, 2012, "on", ANY, "owners", "https://www.fordfusionclub.com/threads/08-fusion-cigarette-lighter-stays-powered-on-when-car-shut-off.334542/"],
      [2013, 2020, "mixed", "A built-in USB port", "tested", "", "We timed a 2018: the USB ports went off after about 17 seconds. The 12V outlets were still on after 9 minutes."]]],
    "Transit 12 or 15 passenger": ["van", [[2015, NOW, "timer", ANY, "clash", "https://www.fordtransitusaforum.com/threads/12-volt-socket-power.9625/", "Owners say about 30 minutes. The manual says it goes off with the ignition."]]] },
  GMC: {
    "Savana 12 or 15 passenger": ["van", [[2005, NOW, "on", ANY, "manual", "https://contentdelivery.ext.gm.com/content/dam/cope/en_us/public/pdf_assets/active/owners_manuals_browse/2021/21_CHEV_Express_OM_en_US_U_84401538B_2021JAN04_2P.pdf"]]],
    Yukon: ["big", [
      [2005, 2006, "on", ANY, "owners", "https://www.tahoeforum.com/threads/12-volt-charging.530335/"],
      [2007, 2014, "on", ANY, "both", "https://www.tahoeyukonforum.com/threads/12v-outlets-always-on.141272/"],
      [2015, 2020, "mixed", "Test it first. A fuse decides, and it varies", "both", "https://www.tahoeyukonforum.com/threads/rear-power-outlet-drain-battery.112518/"],
      [2021, NOW, "door", ANY, "both", "https://www.tahoeyukonforum.com/threads/2021-tahoe-always-on-usb.133482/"]]] },
  Honda: {
    Accord: ["sedan", [[2005, NOW, "cut", ANY, "both", "https://m-sedan.com/accessory_power_sockets-3185.html"]]],
    Civic: ["sedan", [[2005, NOW, "cut", ANY, "both", "https://www.civicx.com/forum/threads/12v-power-while-engine-off.57362/"]]],
    "CR-V": ["suv2", [[2005, NOW, "cut", ANY, "both", "https://owners.honda.com/utility/download?path=%2Fstatic%2Fpdfs%2F2019%2FCR-V%2F2019_CR-V_Audio_Connectivity_Touch-Screen.pdf"]]],
    Odyssey: ["mini", [[2005, NOW, "cut", ANY, "both", "https://www.manualslib.com/manual/1261111/Honda-Odyssey-2018.html?page=235"]]],
    Pilot: ["suv3", [[2005, NOW, "cut", ANY, "both", "https://www.manualslib.com/manual/513449/Honda-Pilot.html?page=190"]]] },
  Hyundai: {
    Elantra: ["sedan", [[2005, NOW, "cut", KIA, "guess", "", "Based on the Sonata and Palisade."]]],
    Palisade: ["suv3", [[2020, NOW, "cut", KIA, "owners", "https://palisadeforums.org/threads/auto-start-stop.286/"]]],
    Sonata: ["sedan", [[2005, NOW, "cut", KIA, "owners", "https://www.hyundai-forums.com/threads/center-console-power-outlet-not-functioning.172730/"]]] },
  Kia: {
    Carnival: ["mini", [[2022, NOW, "cut", KIA, "manual", "https://dealervideos.kia.com/ffg/ka413/2026/2026_carnival_ffg.pdf"]]],
    Rio: ["sedan", [[2005, 2023, "cut", KIA, "manual", "https://www.dezosmanuals.com/wp-content/uploads/2021/09/2016-Kia-Rio-FFG.pdf"]]],
    Sedona: ["mini", [
      [2006, 2014, "mixed", "The one front outlet that goes off with the car. Try each", "manual", "https://www.carmanualsonline.info/kia-sedona-2012-2-g-owner-s-manual/21"],
      [2015, 2021, "cut", KIA, "guess", "", "Based on newer Kias."]]],
    Telluride: ["suv3", [[2020, NOW, "cut", KIA, "manual", "https://owners.kia.com/content/dam/kia/us/owners/pdf/2022/2022-Kia-Telluride-Vehicle-Feature-Tips.pdf"]]] },
  Mazda: {
    "CX-5": ["suv2", [[2013, 2025, "mixed", "The front 12V outlet. The console and cargo ones are always on", "both", "https://www.mazdausa.com/static/manuals/2019/cx5/contents/06040400.html"]]],
    "CX-9": ["suv3", [
      [2007, 2015, "mixed", "The front 12V outlet", "guess", "", "Based on the newer CX-9."],
      [2016, 2023, "mixed", "The front 12V outlet. The rear one is always on", "manual", "https://www.mazdausa.com/static/manuals/2021/cx-9/contents/06040400.html"]]] },
  Nissan: {
    Pathfinder: ["suv3", [
      [2005, 2012, "mixed", "The top dash or console outlet. The lower dash and cargo ones are always on", "manual", "https://www.nissan-cdn.net/content/dam/Nissan/pr/Owners-manuals/pathfinder/2009-pathfinder_owner_manual.pdf"],
      [2013, 2020, "mixed", "The front or console outlet. The cargo one is always on", "manual", "https://owners.nissanusa.com/content/techpub/ManualsAndGuides/Pathfinder/2018/2018-Pathfinder-quick-reference-guide.pdf"],
      [2022, NOW, "test", "Test it first", "none", ""]]],
    Rogue: ["suv2", [
      [2008, 2013, "test", "Test it first", "none", ""],
      [2014, 2015, "cut", "The front or console outlet", "manual", "https://owners.nissanusa.com/content/techpub/ManualsAndGuides/Rogue/2015/2015-Rogue-owner-manual.pdf"],
      [2016, 2020, "timer", "The front or console outlet", "manual", "https://www.nissanusa.com/content/dam/Nissan/us/manuals-and-guides/rogue/2016/2016-Nissan-Rogue-owner-manual.pdf", "It goes off about a minute after a door is left open."],
      [2021, NOW, "test", "Test it first", "none", ""]]] },
  Subaru: {
    Ascent: ["suv3", [[2019, NOW, "cut", ANY, "manual", "https://www.suascent.com/usb-power-supply-4448.html"]]],
    Outback: ["suv2", [[2005, NOW, "cut", ANY, "both", "https://www.carmanualsonline.info/subaru-outback-2008-4-g-owners-manual/23"]]] },
  Toyota: {
    Camry: ["sedan", [[2005, NOW, "cut", ANY, "manual", "https://www.manualslib.com/manual/1084789/Toyota-2006-Camry.html?page=211"]]],
    Corolla: ["sedan", [[2005, NOW, "cut", ANY, "manual", "https://assets.sia.toyota.com/publications/en/om-s/OM16E1QRG/pdf/OM16E1QRG.pdf"]]],
    Highlander: ["suv3", [[2005, NOW, "cut", ANY, "manual", "https://www.tohighlander.com/power_outlets-259.html"]]],
    RAV4: ["suv2", [[2005, NOW, "cut", ANY, "both", "https://www.trav4.net/power_outlets-205.html"]]],
    Sienna: ["mini", [[2005, NOW, "cut", ANY, "both", "https://www.manualslib.com/manual/714222/Toyota-Sienna-2014.html?page=32"]]] },
};

// How it goes into each kind of car. Lengths are estimates.
// look: how far from the radar people count, in cm (4.5, 5, 5.5 and 6 feet). wait: seconds after the keys are gone. Both are estimates from the
// size of the car, for the unit's settings. See settingsFor() below.
const KIND = {
  sedan: { name: "sedan", look: 137, wait: 15, spot: "On the ceiling, over the middle of the back seat, facing straight down.", cable: "About 12 ft to the front outlet. Buy 15 ft.",
    seats: "each back seat", watch: "With a sunroof or glass roof, use the solid part of the ceiling next to it. A tall child on a booster can sit too close: keep the unit at least 16 inches from their chest." },
  suv2: { name: "two-row SUV", look: 137, wait: 15, spot: "On the ceiling, over the middle of the back seat, facing straight down.", cable: "About 13 ft to the front outlet. Buy 15 ft.",
    seats: "each back seat", watch: "With a glass roof, use the solid part of the ceiling next to it." },
  suv3: { name: "three-row SUV", look: 152, wait: 15, spot: "On the ceiling, in the middle, between the second and third rows. If children only sit in the second row, right above it.", cable: "About 16 ft to the front outlet. Buy 20 ft.",
    seats: "every second and third row seat", watch: "Stay clear of ceiling vents and a glass roof. If the test shows it can't see both rows, put it over the row your children use." },
  mini: { name: "minivan", look: 152, wait: 15, spot: "On the ceiling, in the middle, between the second and third rows. If children only sit in the second row, right above it.", cable: "About 16 ft to the front outlet. Buy 20 ft.",
    seats: "every second and third row seat", watch: "Stay clear of the drop-down screen and ceiling vents. If the test shows it can't see both rows, put it over the row your children use." },
  big: { name: "full-size SUV", look: 168, wait: 20, spot: "On the ceiling, in the middle, between the second and third rows. If children only sit in the second row, right above it.", cable: "About 18 ft to the front outlet. Buy 20 ft.",
    seats: "every second and third row seat", watch: "The rows are further apart here, so one unit may only see one of them. Test every seat. If it misses some, put it over the row your children use or add the extension." },
  van: { name: "passenger van", look: 183, wait: 20, spot: "On the ceiling, in the middle, between the two rows your children use most.", cable: "About 16 ft to the second row, plus 3 ft for each row behind it. Buy 25 ft.",
    seats: "every seat in those two rows", watch: "One unit covers two rows, not the whole van. The extension takes the rows behind. High seat backs can hide the row in front of the unit, so test every seat." },
};

// The same, with the extension: a second radar on a USB-C cable. usual: show it first. Two-row cars don't need one.
const EXT = {
  mini: { usual: true, where: "Above row 2", where2: "Above row 3", spot: "On the ceiling, in the middle, right above the second row.", spot2: "On the ceiling, in the middle, right above the third row.", link: "about 3 ft",
    cable: "About 14 ft to the front outlet. Buy 15 ft.", watch: "Stay clear of the drop-down screen and ceiling vents." },
  suv3: { usual: false, where: "Above row 2", where2: "Above row 3", spot: "On the ceiling, in the middle, right above the second row.", spot2: "On the ceiling, in the middle, right above the third row.", link: "about 3 ft",
    cable: "About 14 ft to the front outlet. Buy 15 ft.", watch: "Stay clear of ceiling vents and a glass roof." },
  big: { usual: false, where: "Above row 2", where2: "Above row 3", spot: "On the ceiling, in the middle, right above the second row.", spot2: "On the ceiling, in the middle, right above the third row.", link: "about 4 ft",
    cable: "About 15 ft to the front outlet. Buy 20 ft.", watch: "Stay clear of ceiling vents and a glass roof." },
  van: { usual: true, where: "Between rows 2 and 3", where2: "Over the last rows", spot: "On the ceiling, in the middle, between the second and third rows.",
    spot2: "In a 15 passenger van, on the ceiling between the last two rows. In a 12 passenger, right above the last row.", link: "about 6 ft", seats: "every seat behind the driver",
    cable: "About 18 ft to the front outlet. Buy 25 ft.",
    watch: "High seat backs can hide the row in front of a unit, so test every seat." },
};

// The settings to start with in a car, for the app and the settings page. The unit's own limits: look 100 to 200 cm, wait
// 10 to 30 s, alone 120 to 900 s.
// alone: seconds of standing still with the power on and no keys around. When the outlet goes off with the car, that's
// traffic or a drive-through, so it can wait longer, but only where we're sure about the outlet.
// chime: 1 when the unit can tell by itself that you parked, because its power goes off.
function settingsFor(kind, does, plug, sure) {
  const goesOff = does === "cut" || does === "door", known = !["guess", "clash", "none"].includes(sure);
  return { look: KIND[kind].look, wait: KIND[kind].wait, alone: goesOff && known ? 600 : 300, chime: goesOff || (does === "mixed" && !/^Test/.test(plug)) ? 1 : 0 };
}
