const BASE = "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/";

export const TEAM_LOGOS: Record<string, string> = {
  // Liga 1 Indonesia
  "Borneo FC": `${BASE}971nr7DeaQFsvjx3K-CIpA_500x500.png`,
  "Bali United": `${BASE}6jWWRbyJ1K3tu48xCP33Gg_500x500.png`,
  "Persija Jakarta": `${BASE}zG89oHU9U0HCCF-zutao2Q_500x500.png`,
  "PSM Makassar": `${BASE}1-PbIEfjB_RIrtqlxGEK7w_500x500.png`,
  "Arema FC": `${BASE}gF6obPRsLgF7Oj3wEl7vtQ_500x500.png`,
  "Persijap": `${BASE}HCG4bdN8KtlIb4HrS5VGtA_500x500.png`,
  "Persijap Jepara": `${BASE}HCG4bdN8KtlIb4HrS5VGtA_500x500.png`,
  "Persib Bandung": `${BASE}vz3sAUeQHGojebEtEtTFcg_500x500.png`,
  "Persik Kediri": `${BASE}jz2h8KmLrZz9pgMq36GPtw_500x500.png`,
  "Persita Tangerang": `${BASE}KS6m2kDLyw-alBwraSvPZA_500x500.png`,
  "PSS Sleman": `${BASE}O9oSqdIsDxMrh1sQAeJAMQ_500x500.png`,
  "Persebaya Surabaya": `${BASE}sknmRTJdv0tHxLHy-H1L8Q_500x500.png`,
  "Madura United": `${BASE}CNX6-D-GQreUaKK_8zdpnQ_500x500.png`,
  // Liga 2 Indonesia
  "RANS Nusantara FC": `${BASE}diyZ10i4yXsFsaiQtwiHmw_500x500.png`,
  "Semen Padang FC": `${BASE}NJbgskD55Z91SB0VmxLo8g_500x500.png`,
  "Persipura Jayapura": `${BASE}Y7_KBN0qL5xijhcUZACBdg_500x500.png`,
  "PSIS Semarang": `${BASE}4WCvjYPKO3bItyA2lr35sQ_500x500.png`,
  "PSMS Medan": `${BASE}L_1QIyvFAKE-fkoSIu9i2w_500x500.png`,
  "Persis Solo": `${BASE}N8ehfu0um3u2H7RwOfmmZg_500x500.png`,
  "PSBS Biak": `${BASE}GLyIWrZBKXTWi8XyhA462A_500x500.png`,
  "PS Barito Putera": `${BASE}a7orxZZuY_jCr3-aniREGA_500x500.png`,
  "Persela Lamongan": `${BASE}BGEck3TFEr5qQHmE2KuQOA_500x500.png`,
  "Persiba Balikpapan": `${BASE}hqGNd6NdcR9y_yaRhiPehQ_500x500.png`,
  // J1 League Jepang (20 klub)
  "Nagoya Grampus": `${BASE}hS8RiK1_9bYDt3qtgXaM5w_500x500.png`,
  "Yokohama F. Marinos": `${BASE}hsxg163t-0orzfK0BQXiEg_500x500.png`,
  "Urawa Red Diamonds": `${BASE}5_yrxVeTBavGzlsXBszCJA_500x500.png`,
  "Tokyo Verdy": `${BASE}DwUSGzJIzZzSmlrD9FEt0A_500x500.png`,
  "Fagiano Okayama": `${BASE}2LLFWn2RBaSk0c7mLYII9A_500x500.png`,
  "Kawasaki Frontale": `${BASE}SvFYZOFQjuReWndZQ8ycPw_500x500.png`,
  "Avispa Fukuoka": `${BASE}XHKC-7lamjiX6Xou9m39iA_500x500.png`,
  "Gamba Osaka": `${BASE}EIY4eXUN0FJHMBDBAN-Mvw_500x500.png`,
  "Vissel Kobe": `${BASE}nuq4MVRU_tBxqFzif7QOEg_500x500.png`,
  "Kashima Antlers": `${BASE}uNmrpwD81EyvuuDOTK0cbA_500x500.png`,
  "Kashiwa Reysol": `${BASE}Zy3E-jtTgVDY2x3RKhdswA_500x500.png`,
  "FC Tokyo": `${BASE}8i2-RATXhi2q5oHUacYJHA_500x500.png`,
  "Shimizu S-Pulse": `${BASE}U25MQPFYB-VJI2HPxQMouQ_500x500.png`,
  "Cerezo Osaka": `${BASE}5TsoMagYxRWw963_OZshfg_500x500.png`,
  "Sanfrecce Hiroshima": `${BASE}2xfheJl4zCYR3EzJ2i91zw_500x500.png`,
  "JEF United Chiba": `${BASE}N_KBxBFZAOTikWoK1PtSYw_500x500.png`,
  "Machida Zelvia": `${BASE}MVWXREe1uTDGiUSinzT4BA_500x500.png`,
  "V-Varen Nagasaki": `${BASE}qXsMyH9Sav6WeKLG2_CLew_500x500.png`,
  "Kyoto Sanga": `${BASE}YFTKWrtRKzvy5yizYxcMbA_500x500.png`,
  "Mito HollyHock": `${BASE}bHE7rrq1-xGauICSKAGrfw_500x500.png`,
};

export function getTeamLogo(name: string, apiLogo?: string): string | undefined {
  if (apiLogo) return apiLogo;
  if (TEAM_LOGOS[name]) return TEAM_LOGOS[name];
  const nl = name.toLowerCase();
  const key = Object.keys(TEAM_LOGOS).find((k) => nl.includes(k.toLowerCase()) || k.toLowerCase().includes(nl));
  return key ? TEAM_LOGOS[key] : undefined;
}
