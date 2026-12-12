// Filipino text, keyed by the English text used in the code (see i18n.js).
// Keep {slots} exactly as they are. Physics and power-market terms (supply, demand, peak, entropy,
// Red Alert, trip...) stay in English on purpose: that is how class and the news use them.
export const FIL = {
  // Header and shared
  'Start': 'Simula', 'Build': 'Magtayo', 'Predict': 'Manghula', 'Run': 'Patakbuhin', 'Results': 'Resulta',
  'Back': 'Bumalik', 'Back to the start screen': 'Bumalik sa simula',
  'Mute or unmute music': 'I-mute o i-unmute ang musika',
  'Music on': 'May musika', 'Music off': 'Walang musika',
  'Close': 'Isara',
  'Philippines': 'Pilipinas', 'PHILIPPINES': 'PILIPINAS',
  'No events': 'Walang event',

  // Start screen
  'Keep the lights on across Luzon, Visayas and Mindanao. Build power plants, predict the market, then watch statistical mechanics set the price.':
    'Panatilihing may ilaw ang Luzon, Visayas at Mindanao. Magtayo ng mga planta, hulaan ang merkado, at panoorin kung paano itinatakda ng statistical mechanics ang presyo.',
  'Main menu': 'Pangunahing menu',
  'Play': 'Maglaro', 'How to play': 'Paano maglaro', 'Settings': 'Mga setting', 'Credits': 'Mga gumawa',
  'Credits and data sources': 'Mga gumawa at pinagkunan ng datos',
  'Pick power plants for each grid. Each type only fits certain sites (geothermal near volcanoes, hydro on rivers), but where you build inside a grid does not change the results. Watch your budget and keep enough reserve for the peak.':
    'Pumili ng mga planta para sa bawat grid. May mga lugar lang na bagay sa bawat uri (geothermal malapit sa bulkan, hydro sa ilog), pero hindi nagbabago ang resulta kahit saan ka magtayo sa loob ng grid. Bantayan ang badyet at magtabi ng sapat na reserba para sa peak.',
  'Lock in your guesses: which grid gets a Red Alert first, how high prices go, where power flows.':
    'I-lock ang mga hula mo: aling grid ang unang magre-Red Alert, gaano kataas ang presyo, at saan dadaloy ang kuryente.',
  'Hour by hour, plants randomly trip (Bernoulli) and demand swings (Gaussian). Throw events like a typhoon or a heatwave.':
    'Bawat oras, may mga plantang biglang nagti-trip (Bernoulli) at pabago-bago ang demand (Gaussian). Magpasok ng mga event tulad ng bagyo o matinding init.',
  'Compare': 'Ihambing',
  'See the market state probabilities P(n), the entropy, and how your predictions held up.':
    'Tingnan ang mga probabilidad ng estado ng merkado P(n), ang entropy, at kung tumama ang mga hula mo.',
  'Music': 'Musika', 'Music volume': 'Lakas ng musika', 'Soundtrack': 'Tugtog',
  'Calm lo-fi': 'Kalmadong lo-fi', 'Upbeat chiptune': 'Masiglang chiptune', 'OPM acoustic': 'OPM acoustic',
  'Default mode': 'Default na mode', 'Whole Philippines': 'Buong Pilipinas', 'Single grid': 'Isang grid',
  'Difficulty': 'Hirap ng laro', 'Easy': 'Madali', 'Normal': 'Katamtaman', 'Typhoon season': 'Panahon ng bagyo',
  'Physics overlay (show equations on screen)': 'Physics overlay (ipakita ang mga equation sa screen)', 'On': 'Naka-on', 'Off': 'Naka-off',
  'Language': 'Wika', 'English': 'English', 'Filipino': 'Filipino',
  'Made by Group 4': 'Gawa ng Group 4',
  'Reference data:': 'Sangguniang datos:',
  'Department of Energy (DOE) Power Statistics; IEMOP. In-game prices are simulated and are not actual WESM prices.':
    'Department of Energy (DOE) Power Statistics; IEMOP. Simulated ang mga presyo sa laro at hindi ito ang aktuwal na presyo sa WESM.',
  'Map outlines:': 'Hugis ng mapa:',
  'Natural Earth. Mindoro, Palawan and Masbate are off-grid in real life; the game treats them as part of the Luzon grid.':
    'Natural Earth. Sa totoong buhay, hindi konektado sa grid ang Mindoro, Palawan at Masbate; sa laro, bahagi sila ng Luzon grid.',
  'Font:': 'Font:', 'Music:': 'Musika:',

  // Plant types and sites
  'Solar': 'Solar', 'Hydro': 'Hydro', 'Wind': 'Hangin', 'Geothermal': 'Geothermal', 'Nuclear': 'Nukleyar', 'Coal': 'Karbon', 'Natural gas': 'Natural gas', 'Diesel': 'Diesel',
  'Daytime only, dips when cloudy': 'Sa araw lang, humihina kapag maulap',
  'Weaker in the dry season': 'Mas mahina kapag tagtuyot',
  'Strongest in amihan season': 'Pinakamalakas kapag amihan',
  'Steady day and night': 'Tuloy-tuloy araw at gabi',
  'What-if: huge, steady, costly': 'What-if: malaki, matatag, magastos',
  'Big baseload, trips now and then': 'Malaking baseload, minsan nagti-trip',
  'Flexible, follows the evening peak': 'Flexible, sumasabay sa peak sa gabi',
  'Cheap to build, pricey to run': 'Murang itayo, mahal patakbuhin',
  'flat, sunny land': 'patag at maaraw na lupa',
  'big rivers with a drop': 'malalaking ilog na may mataas na bagsak',
  'windy coasts and ridges': 'mahanging baybayin at tagaytay',
  'only near volcanoes': 'sa malapit sa bulkan lang',
  'coast with stable ground (Bataan only)': 'baybaying may matatag na lupa (Bataan lang)',
  'coastal ports for coal ships': 'mga pantalan para sa mga barko ng karbon',
  'next to an LNG terminal': 'katabi ng LNG terminal',
  'almost anywhere': 'halos kahit saan',

  // Build screen
  'Map': 'Mapa', 'Plants': 'Mga planta', 'Check': 'Suriin',
  'Build your power fleet': 'Itayo ang iyong mga planta',
  'Pick a grid, then add plants. Each type can only go on matching sites. Costs and risks are game values.':
    'Pumili ng grid, saka magdagdag ng mga planta. Sa angkop na lugar lang puwede ang bawat uri. Pang-laro lang ang mga gastos at panganib.',
  'Simulation mode': 'Mode ng simulation', 'Whole PH': 'Buong PH',
  'Map of the Philippines with the plants you have built': 'Mapa ng Pilipinas na may mga plantang naitayo mo',
  '{type} sites:': 'Lugar para sa {type}:',
  'Free slots:': 'Bakanteng puwesto:',
  '{n}% reserve': '{n}% reserba',
  "Within a grid, the exact site doesn't change the results; only how many plants each grid has. Mindoro, Palawan and Masbate are off-grid in real life; here they count as part of the Luzon grid.":
    'Sa loob ng grid, hindi nakaaapekto sa resulta ang eksaktong lugar; ang bilang lang ng planta ng bawat grid ang mahalaga. Sa totoong buhay, hindi konektado sa grid ang Mindoro, Palawan at Masbate; dito, bahagi sila ng Luzon grid.',
  'Building in {grid}': 'Nagtatayo sa {grid}',
  '{n}%/day trip': '{n}%/araw trip', '{n} coins': '{n} coins',
  'No sites here': 'Walang lugar dito', '{n}/{cap} sites free': '{n}/{cap} bakante',
  'Remove one {type} unit': 'Magbawas ng isang unit ng {type}', 'Add one {type} unit': 'Magdagdag ng isang unit ng {type}',
  '{place} CAPACITY / PEAK': 'KAPASIDAD / PEAK: {place}',
  '{n}% reserve margin': '{n}% na reserba',
  'BUDGET': 'BADYET', 'EXPECTED TRIPS': 'INAASAHANG TRIP', '/day': '/araw',
  'Over budget': 'Lampas sa badyet', 'Next: predictions →': 'Susunod: mga hula →',

  // Predict screen
  'Q1 to 3': 'Tanong 1–3', 'Q4 to 6': 'Tanong 4–6', 'Questions': 'Mga tanong', 'Lock in': 'I-lock',
  'Make your predictions': 'Gawin ang iyong mga hula',
  'Lock these in before the week runs. You get scored against what the simulation actually does.':
    'I-lock ang mga ito bago tumakbo ang linggo. Ihahambing ang mga sagot mo sa aktuwal na mangyayari sa simulation.',
  'QUESTION {n}': 'TANONG {n}',
  'Which grid hits a Red Alert first?': 'Aling grid ang unang magre-Red Alert?',
  "How high will {grid}'s price go this week?": 'Gaano kataas aabot ang presyo sa {grid} ngayong linggo?',
  "Which plant sets {grid}'s price at the 7 PM peak?": 'Aling planta ang nagtatakda ng presyo sa {grid} sa peak na 7 PM?',
  'At the afternoon peak, which way does power flow on the Leyte–Luzon link?': 'Sa peak sa hapon, saan dumadaloy ang kuryente sa Leyte–Luzon link?',
  'Which grid will be the most predictable (lowest entropy)?': 'Aling grid ang pinakamadaling hulaan (pinakamababang entropy)?',
  'How many Red Alert hours will the whole country get this week?': 'Ilang oras ng Red Alert ang mararanasan ng buong bansa ngayong linggo?',
  'How many Red Alert hours will {grid} get this week?': 'Ilang oras ng Red Alert ang mararanasan ng {grid} ngayong linggo?',
  'Supply vs demand': 'Supply vs demand', 'Merit order': 'Merit order', 'Marginal plant': 'Marginal plant',
  'Interconnection': 'Interkoneksiyon', 'Entropy': 'Entropy', 'Bernoulli outages': 'Bernoulli outages',
  'None of them': 'Wala sa kanila', 'About the same': 'Halos pareho', 'No flow': 'Walang daloy', 'Keeps switching': 'Pabago-bago',
  '₱5 to ₱8': '₱5–₱8', '₱8 to ₱14': '₱8–₱14', '₱14 to ₱25': '₱14–₱25', 'Hits the ₱32 cap': 'Aabot sa ₱32 cap',
  'Your setup': 'Ang iyong setup', 'Answered': 'Nasagutan',
  'Why predict first? Guessing before you see the result shows whether your intuition about randomness matches what the ensemble actually does.':
    'Bakit huhulaan muna? Kapag nanghula ka bago makita ang resulta, malalaman mo kung tugma ang kutob mo tungkol sa randomness sa talagang ginagawa ng ensemble.',
  'Lock in and run the week ▶': 'I-lock at patakbuhin ▶', 'Back to building': 'Bumalik sa pagtatayo',

  // Scored predictions (Run and Results screens)
  'Red Alert first': 'Unang nag-Red Alert', "{grid}'s top price": 'Pinakamataas na presyo sa {grid}', "Luzon's top price": 'Pinakamataas na presyo sa Luzon' /* older share links */, 'Price setter at 7 PM': 'Nagtakda ng presyo sa 7 PM',
  'HVDC flow direction': 'Direksiyon ng daloy sa HVDC', 'Most predictable grid': 'Pinakamadaling hulaang grid', 'Red Alert hours': 'Oras ng Red Alert',
  'No answer given': 'Walang sagot', 'another plant': 'ibang planta',
  "You said {mine}. Checked at week's end.": 'Hula: {mine}. Susuriin sa dulo ng linggo.',
  'You said {mine}. Answer: {real}.': 'Hula: {mine}. Sagot: {real}.',
  'You said {mine} h. It was {real} h.': 'Hula: {mine} h. Sagot: {real} h.',
  'You said {mine} h. {real} h so far.': 'Hula: {mine} h. {real} h na sa ngayon.',

  // Market states, alerts and events
  'Deep shortage': 'Matinding kakulangan', 'Shortage': 'Kakulangan', 'Balanced': 'Balanse', 'Surplus': 'Sobra', 'Large surplus': 'Malaking sobra', 'Thin': 'Manipis',
  'RED ALERT': 'RED ALERT', 'YELLOW': 'YELLOW', 'NORMAL': 'NORMAL',
  'Heatwave': 'Matinding init', 'Demand up 8%': 'Tataas ng 8% ang demand',
  'Typhoon': 'Bagyo', 'Trip chance tripled': 'Triple ang tsansang mag-trip',
  'Malampaya maintenance': 'Maintenance ng Malampaya', 'Gas output halved': 'Kalahati na lang ang output ng gas',
  'Christmas Eve': 'Bisperas ng Pasko', 'Demand down 10%': 'Bababa ng 10% ang demand',
  'Cloudy day': 'Maulap na araw', 'Solar output down 60%': 'Bababa ng 60% ang output ng solar',
  'Cut the HVDC links': 'Putulin ang mga HVDC link', 'Each grid goes it alone': 'Kani-kaniya ang bawat grid',

  // Run screen
  'Grids': 'Mga grid', 'Grid': 'Grid', 'Chart': 'Tsart', 'Events': 'Mga event', 'Prices': 'Presyo', 'Predictions': 'Mga hula',
  'Day {d}': 'Araw {d}', 'See the results': 'Tingnan ang mga resulta', 'See results': 'Resulta', 'Resume': 'Ituloy', 'Pause': 'Ihinto muna',
  'Go back to your predictions? This week will be discarded, and a new one starts when you lock in again.':
    'Bumalik sa mga hula mo? Mawawala ang linggong ito, at magsisimula ang bago kapag nag-lock ka ulit.',
  '{place}, live': '{place}, live',
  '{grid} coloured by market state, with its plants': '{grid} na may kulay ayon sa estado ng merkado, kasama ang mga planta nito',
  'The three grids coloured by market state, with plants and power flows': 'Ang tatlong grid na may kulay ayon sa estado ng merkado, kasama ang mga planta at daloy ng kuryente',
  'power flow': 'daloy ng kuryente', 'tripped plant': 'nag-trip na planta',
  'SUPPLY': 'SUPPLY', 'DEMAND': 'DEMAND', 'PH SUPPLY': 'SUPPLY NG PH', 'PH DEMAND': 'DEMAND NG PH', 'RED ALERT HOURS': 'ORAS NG RED ALERT', 'INTER-GRID FLOW': 'DALOY SA MGA GRID',
  'Supply': 'Supply', 'Demand': 'Demand', 'Δ net': 'Δ net', 'Price': 'Presyo', '₱32 cap': '₱32 cap', 'cap': 'cap',
  'Supply vs demand, last 24 hours': 'Supply vs demand, huling 24 oras',
  'Supply and demand over the last 24 hours': 'Supply at demand sa huling 24 oras', 'Price per grid over the last 24 hours': 'Presyo ng bawat grid sa huling 24 oras',
  'Power (MW)': 'Kuryente (MW)', 'Hour of the day': 'Oras ng araw', 'Supply incl. shared power': 'Supply kasama ang ibinahagi',
  'Homes with power': 'Bahay na may kuryente', 'Dark = rotating brownout': 'Madilim = brownout',
  'Run 1,000-week ensemble (Python)': '1,000-linggong ensemble (Python)',
  'Week over · see results →': 'Tapos na · tingnan ang resulta →',

  // Ensemble dialog
  'Ensemble analysis': 'Pagsusuri ng ensemble',
  'Running 1,000 simulated weeks on the Python backend…': 'Pinatatakbo ang 1,000 simulated na linggo sa Python backend…',
  'Running 1,000 simulated weeks with Python in your browser… The first run downloads Python, so it takes a little longer.':
    'Pinatatakbo ang 1,000 simulated na linggo gamit ang Python sa iyong browser… Mas matagal ang unang takbo dahil dina-download pa ang Python.',
  'The ensemble could not run: {problem}': 'Hindi tumakbo ang ensemble: {problem}',
  '{weeks} weeks · on average {mean} Red Alert hours a week (1 in 10 weeks had {p90} or more).':
    '{weeks} linggo · karaniwang {mean} oras ng Red Alert bawat linggo (1 sa 10 linggo ang umabot sa {p90} o higit pa).',
  'P(n) from the runs (bars) vs master-equation steady state (outline)': 'P(n) mula sa mga run (mga bar) vs steady state ng master equation (balangkas)',
  'H = {h} (theory {theory}) · mean price ₱{price} · at cap {share}% of hours': 'H = {h} (teorya {theory}) · average na presyo ₱{price} · nasa cap sa {share}% ng mga oras',
  'Price histogram (₱/kWh bins)': 'Histogram ng presyo (mga bin na ₱/kWh)',
  '₱{from}–{to}: {n} hours': '₱{from}–{to}: {n} oras',
  'P(n): how often each state happens': 'P(n): gaano kadalas ang bawat estado',
  'Entropy H: 0 = always the same state, 1.61 = all five states equally often': 'Entropy H: 0 = laging iisang estado, 1.61 = pantay-pantay ang dalas ng limang estado',
  'Share of hours': 'Bahagi ng mga oras', 'Hours': 'Mga oras',
  'State n: 0 = deep shortage … 4 = large surplus': 'Estado n: 0 = matinding kakulangan … 4 = malaking sobra',
  'Price, ₱/kWh (each bar starts at its label)': 'Presyo, ₱/kWh (nagsisimula ang bawat bar sa label nito)',

  // Results screen
  'Summary': 'Buod',
  'No Red Alerts all week': 'Walang Red Alert buong linggo',
  '{grid} had a rough week': 'Mahirap ang linggo ng {grid}',
  '{short} ran short, {calm} held steady': 'Kinapos ang {short}, nanatiling matatag ang {calm}',
  'SHARED RESULTS · {n} HOURS SIMULATED': 'IBINAHAGING RESULTA · {n} ORAS NA SIMULATION',
  'WEEK COMPLETE · {n} HOURS SIMULATED': 'TAPOS NA ANG LINGGO · {n} ORAS NA SIMULATION',
  'grids cut off': 'putol ang koneksiyon ng mga grid', '3 grids linked by HVDC': '3 grid na konektado ng HVDC', '{grid} grid only': '{grid} grid lang',
  'PREDICTIONS': 'MGA HULA', 'right': 'tama', 'right, by the player': 'tama, ng naglaro',
  '{n}% of the week': '{n}% ng linggo',
  'HIGHEST PRICE': 'PINAKAMATAAS NA PRESYO', 'HOMES WITH POWER': 'BAHAY NA MAY KURYENTE', 'week average': 'average sa linggo',
  'Day {d}, {h} {ampm}': 'Araw {d}, {h} {ampm}',
  'Average price': 'Average na presyo', 'Highest price': 'Pinakamataas na presyo', 'Power shared': 'Kuryenteng ibinahagi',
  'none': 'wala', '{n} GWh in': '{n} GWh papasok', '{n} GWh out': '{n} GWh palabas',
  'Time spent in each market state:': 'Oras sa bawat estado ng merkado:',
  'Their predictions': 'Mga hula nila', 'Your predictions': 'Mga hula mo', '{n} of {total} right': '{n} sa {total} ang tama',
  'Link copied': 'Nakopya ang link', 'My PESO-GRID week': 'Ang linggo ko sa PESO-GRID', 'Copy this link:': 'Kopyahin ang link na ito:',
  'Share link': 'Ibahagi', 'Play your own': 'Maglaro ka rin', 'Restart': 'Ulitin',
};
