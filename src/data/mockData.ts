export const mockAlerts = [
  {
    id: 1,
    type: 'flood',
    severity: 'critical',
    location: 'Sector 45, Chandigarh',
    coordinates: { lat: 30.7333, lng: 76.7794 },
    timestamp: new Date().toISOString(),
    affectedPeople: 1200,
    description: 'Severe flooding reported in low-lying areas',
  },
  {
    id: 2,
    type: 'fire',
    severity: 'high',
    location: 'Industrial Area Phase 2',
    coordinates: { lat: 30.7046, lng: 76.7179 },
    timestamp: new Date(Date.now() - 300000).toISOString(),
    affectedPeople: 450,
    description: 'Industrial fire in progress, evacuations underway',
  },
  {
    id: 3,
    type: 'earthquake',
    severity: 'medium',
    location: 'Mohali District',
    coordinates: { lat: 30.7046, lng: 76.7179 },
    timestamp: new Date(Date.now() - 600000).toISOString(),
    affectedPeople: 5000,
    description: 'Magnitude 4.2 earthquake detected',
  },
  {
    id: 4,
    type: 'cyclone',
    severity: 'high',
    location: 'Panchkula',
    coordinates: { lat: 30.6942, lng: 76.8606 },
    timestamp: new Date(Date.now() - 900000).toISOString(),
    affectedPeople: 3500,
    description: 'Cyclone warning issued, strong winds expected',
  },
];

export const mockAmbulances = [
  {
    id: 'AMB-001',
    status: 'active',
    location: 'Near Civil Hospital',
    coordinates: { lat: 30.7333, lng: 76.7794 },
    eta: 8,
    patientStatus: 'Critical',
    destination: 'PGI Chandigarh',
  },
  {
    id: 'AMB-002',
    status: 'active',
    location: 'Sector 17',
    coordinates: { lat: 30.7410, lng: 76.7885 },
    eta: 12,
    patientStatus: 'Stable',
    destination: 'GMCH-32',
  },
  {
    id: 'AMB-003',
    status: 'available',
    location: 'Fire Station Sector 26',
    coordinates: { lat: 30.7264, lng: 76.8103 },
    eta: null,
    patientStatus: null,
    destination: null,
  },
  {
    id: 'AMB-004',
    status: 'maintenance',
    location: 'Depot',
    coordinates: { lat: 30.7046, lng: 76.7179 },
    eta: null,
    patientStatus: null,
    destination: null,
  },
];

export const mockEvacuationRoutes = [
  {
    id: 'EVA-001',
    name: 'Sector 45 to Safe Zone A',
    status: 'active',
    distance: 4.5,
    estimatedTime: 25,
    evacuees: 850,
    capacity: 1000,
    checkpoints: ['Checkpoint Alpha', 'Checkpoint Beta', 'Safe Zone A'],
  },
  {
    id: 'EVA-002',
    name: 'Industrial Area to Shelter B',
    status: 'active',
    distance: 6.2,
    estimatedTime: 35,
    evacuees: 320,
    capacity: 500,
    checkpoints: ['Industrial Gate', 'Highway Junction', 'Shelter B'],
  },
  {
    id: 'EVA-003',
    name: 'Mohali to Emergency Camp',
    status: 'planned',
    distance: 8.1,
    estimatedTime: 45,
    evacuees: 0,
    capacity: 2000,
    checkpoints: ['Mohali Center', 'NH Route', 'Emergency Camp'],
  },
];

export const mockShelters = [
  {
    id: 'SH-001',
    name: 'Community Center Sector 42',
    capacity: 1000,
    occupied: 750,
    status: 'active',
    facilities: ['Medical', 'Food', 'Water', 'Sanitation'],
    coordinates: { lat: 30.7264, lng: 76.7794 },
  },
  {
    id: 'SH-002',
    name: 'Sports Complex Sector 28',
    capacity: 1500,
    occupied: 1200,
    status: 'active',
    facilities: ['Medical', 'Food', 'Water', 'Sanitation', 'Power'],
    coordinates: { lat: 30.7410, lng: 76.7885 },
  },
  {
    id: 'SH-003',
    name: 'School Auditorium Sector 35',
    capacity: 800,
    occupied: 200,
    status: 'active',
    facilities: ['Food', 'Water', 'Sanitation'],
    coordinates: { lat: 30.7333, lng: 76.8103 },
  },
];

export const mockHospitals = [
  {
    id: 'HOSP-001',
    name: 'PGI Chandigarh',
    coordinates: { lat: 30.7653, lng: 76.7746 },
    capacity: 2000,
    available: 250,
    emergency: true,
  },
  {
    id: 'HOSP-002',
    name: 'GMCH-32',
    coordinates: { lat: 30.7564, lng: 76.7685 },
    capacity: 1200,
    available: 180,
    emergency: true,
  },
  {
    id: 'HOSP-003',
    name: 'Civil Hospital',
    coordinates: { lat: 30.7333, lng: 76.7794 },
    capacity: 800,
    available: 90,
    emergency: true,
  },
];

export const mockAnalyticsData = {
  responseTime: [
    { month: 'Jan', time: 12 },
    { month: 'Feb', time: 11 },
    { month: 'Mar', time: 13 },
    { month: 'Apr', time: 10 },
    { month: 'May', time: 9 },
    { month: 'Jun', time: 8 },
  ],
  incidents: [
    { type: 'Flood', count: 45 },
    { type: 'Fire', count: 32 },
    { type: 'Earthquake', count: 8 },
    { type: 'Cyclone', count: 12 },
    { type: 'Medical', count: 156 },
  ],
  resources: [
    { resource: 'Ambulances', utilized: 75, total: 100 },
    { resource: 'Fire Trucks', utilized: 45, total: 60 },
    { resource: 'Police Vehicles', utilized: 82, total: 100 },
    { resource: 'Rescue Teams', utilized: 28, total: 40 },
  ],
};

export const mockWeatherData = {
  temperature: 28,
  humidity: 65,
  windSpeed: 12,
  precipitation: 0,
  condition: 'Partly Cloudy',
  icon: '02d',
};

export const mockHeatmapData = [
  { lat: 30.7333, lng: 76.7794, intensity: 0.9 },
  { lat: 30.7046, lng: 76.7179, intensity: 0.8 },
  { lat: 30.7410, lng: 76.7885, intensity: 0.6 },
  { lat: 30.6942, lng: 76.8606, intensity: 0.7 },
  { lat: 30.7264, lng: 76.8103, intensity: 0.5 },
  { lat: 30.7653, lng: 76.7746, intensity: 0.4 },
];