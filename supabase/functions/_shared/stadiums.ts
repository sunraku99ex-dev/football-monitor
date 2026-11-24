// Home stadium coordinates by football-data.org team id.
// Ids of the 2026-27 clubs were checked against /competitions/{code}/teams; `// verify` marks unchecked guesses.
// `venue` overrides the stadium name from the API where football-data.org still has an old ground.
export const stadiums: Record<number, { lat: number; lng: number; venue?: string }> = {
  // Premier League (2025-26 clubs)
  57: { lat: 51.5549, lng: -0.1084 }, // Arsenal - Emirates Stadium
  58: { lat: 52.5092, lng: -1.8847 }, // Aston Villa - Villa Park
  1044: { lat: 50.7352, lng: -1.8384 }, // Bournemouth - Vitality Stadium
  402: { lat: 51.4907, lng: -0.2886, venue: 'Gtech Community Stadium' }, // Brentford - Gtech Community Stadium
  397: { lat: 50.8616, lng: -0.0837 }, // Brighton - Amex Stadium
  328: { lat: 53.789, lng: -2.2302 }, // Burnley - Turf Moor
  61: { lat: 51.4817, lng: -0.191 }, // Chelsea - Stamford Bridge
  354: { lat: 51.3983, lng: -0.0855 }, // Crystal Palace - Selhurst Park
  62: { lat: 53.4246, lng: -3.0031, venue: 'Hill Dickinson Stadium' }, // Everton - Hill Dickinson Stadium (Bramley-Moore Dock)
  63: { lat: 51.4749, lng: -0.2217 }, // Fulham - Craven Cottage
  341: { lat: 53.7778, lng: -1.5722 }, // Leeds United - Elland Road
  64: { lat: 53.4308, lng: -2.9608 }, // Liverpool - Anfield
  65: { lat: 53.4831, lng: -2.2004 }, // Manchester City - Etihad Stadium
  66: { lat: 53.4631, lng: -2.2913 }, // Manchester United - Old Trafford
  67: { lat: 54.9756, lng: -1.6217 }, // Newcastle United - St James' Park
  351: { lat: 52.94, lng: -1.1328 }, // Nottingham Forest - City Ground
  71: { lat: 54.9146, lng: -1.3884 }, // Sunderland - Stadium of Light
  73: { lat: 51.6043, lng: -0.0664 }, // Tottenham Hotspur - Tottenham Hotspur Stadium
  563: { lat: 51.5386, lng: -0.0166 }, // West Ham United - London Stadium
  76: { lat: 52.5902, lng: -2.1304 }, // Wolverhampton - Molineux

  // Relegated from the Premier League 2023-24 and 2024-25
  389: { lat: 51.8843, lng: -0.4317 }, // Luton Town - Kenilworth Road
  356: { lat: 53.3703, lng: -1.4709 }, // Sheffield United - Bramall Lane
  338: { lat: 52.6204, lng: -1.1422 }, // Leicester City - King Power Stadium
  349: { lat: 52.0545, lng: 1.1447 }, // Ipswich Town - Portman Road
  340: { lat: 50.9058, lng: -1.3911 }, // Southampton - St Mary's Stadium

  // Championship clubs that may be promoted for 2026-27
  1076: { lat: 52.4481, lng: -1.4956 }, // Coventry City - Coventry Building Society Arena
  343: { lat: 54.5781, lng: -1.2169 }, // Middlesbrough - Riverside Stadium // verify
  74: { lat: 52.509, lng: -1.9639 }, // West Bromwich Albion - The Hawthorns // verify
  68: { lat: 52.6221, lng: 1.3091 }, // Norwich City - Carrow Road // verify
  346: { lat: 51.6498, lng: -0.4015 }, // Watford - Vicarage Road // verify
  322: { lat: 53.7462, lng: -0.3679, venue: 'MKM Stadium' }, // Hull City - MKM Stadium
  70: { lat: 52.9884, lng: -2.1754 }, // Stoke City - bet365 Stadium // verify
  332: { lat: 52.4757, lng: -1.8682 }, // Birmingham City - St Andrew's // verify
  384: { lat: 51.4859, lng: -0.0509 }, // Millwall - The Den // verify

  // La Liga (2025-26 clubs)
  263: { lat: 42.837, lng: -2.688 }, // Alavés - Mendizorroza
  77: { lat: 43.2641, lng: -2.9494 }, // Athletic Club - San Mamés
  78: { lat: 40.4362, lng: -3.5995, venue: 'Riyadh Air Metropolitano' }, // Atlético Madrid - Riyadh Air Metropolitano
  81: { lat: 41.3809, lng: 2.1228 }, // Barcelona - Spotify Camp Nou
  558: { lat: 42.2118, lng: -8.7397 }, // Celta Vigo - Balaídos
  285: { lat: 38.2669, lng: -0.6631 }, // Elche - Martínez Valero
  80: { lat: 41.3479, lng: 2.0756 }, // Espanyol - RCDE Stadium
  82: { lat: 40.3257, lng: -3.7146 }, // Getafe - Coliseum
  298: { lat: 41.9612, lng: 2.8285 }, // Girona - Montilivi
  88: { lat: 39.4947, lng: -0.3643 }, // Levante - Ciutat de València
  89: { lat: 39.59, lng: 2.63 }, // Mallorca - Son Moix
  79: { lat: 42.7967, lng: -1.6371 }, // Osasuna - El Sadar
  87: { lat: 40.3919, lng: -3.6588 }, // Rayo Vallecano - Estadio de Vallecas
  90: { lat: 37.3565, lng: -5.9817 }, // Real Betis - Benito Villamarín
  86: { lat: 40.4531, lng: -3.6883 }, // Real Madrid - Santiago Bernabéu
  1048: { lat: 43.3609, lng: -5.8714 }, // Real Oviedo - Carlos Tartiere // verify
  92: { lat: 43.3014, lng: -1.9737, venue: 'Reale Arena' }, // Real Sociedad - Reale Arena
  559: { lat: 37.384, lng: -5.9706 }, // Sevilla - Ramón Sánchez-Pizjuán
  95: { lat: 39.4746, lng: -0.3583 }, // Valencia - Mestalla
  94: { lat: 39.9441, lng: -0.1036 }, // Villarreal - Estadio de la Cerámica

  // Relegated from La Liga 2023-24 and 2024-25
  267: { lat: 36.84, lng: -2.4354 }, // Almería - Power Horse Stadium
  264: { lat: 36.5027, lng: -6.2727 }, // Cádiz - Nuevo Mirandilla
  83: { lat: 37.153, lng: -3.5958 }, // Granada - Nuevo Los Cármenes
  275: { lat: 28.1001, lng: -15.4567 }, // Las Palmas - Estadio de Gran Canaria
  745: { lat: 40.3404, lng: -3.7605 }, // Leganés - Butarque
  250: { lat: 41.6445, lng: -4.761 }, // Real Valladolid - José Zorrilla

  // Segunda División clubs that may be promoted for 2026-27
  560: { lat: 43.3687, lng: -8.4174 }, // Deportivo La Coruña - Riazor
  84: { lat: 36.734, lng: -4.4262 }, // Málaga - La Rosaleda
  278: { lat: 43.1817, lng: -2.4756 }, // Eibar - Ipurua // verify
  5335: { lat: 43.4762, lng: -3.7932 }, // Racing Santander - El Sardinero
}
