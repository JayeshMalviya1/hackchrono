import axios from 'axios';

const DSS_BACKEND_URL = process.env.NEXT_PUBLIC_DSS_BACKEND_URL || 'http://localhost:8000';

export interface SimulationParams {
  scenario: 'flood' | 'fire' | 'earthquake' | 'cyclone';
  intensity: number;
  location: { lat: number; lng: number };
  duration: number;
}

export interface SimulationResult {
  affectedArea: number;
  estimatedCasualties: number;
  recommendedActions: string[];
  evacuationRoutes: any[];
  resourceRequirements: {
    ambulances: number;
    fireTrucks: number;
    rescueTeams: number;
  };
}

export const runSimulation = async (params: SimulationParams): Promise<SimulationResult> => {
  try {
    const response = await axios.post(`${DSS_BACKEND_URL}/api/simulate`, params);
    return response.data;
  } catch (error) {
    console.error('DSS Backend error:', error);
    // Return mock simulation result
    return getMockSimulationResult(params);
  }
};

const getMockSimulationResult = (params: SimulationParams): SimulationResult => {
  const baseImpact = params.intensity * 100;
  
  return {
    affectedArea: baseImpact * 0.5,
    estimatedCasualties: Math.floor(baseImpact * 0.1),
    recommendedActions: [
      `Evacuate ${Math.floor(baseImpact * 2)} people from affected area`,
      `Deploy ${Math.ceil(params.intensity * 5)} ambulances`,
      `Establish ${Math.ceil(params.intensity * 3)} emergency shelters`,
      'Activate emergency response protocol Level ' + Math.ceil(params.intensity * 3),
    ],
    evacuationRoutes: [
      {
        id: 'SIM-ROUTE-1',
        name: 'Primary Evacuation Route',
        distance: 4.5 + Math.random() * 2,
        capacity: Math.floor(baseImpact * 1.5),
      },
      {
        id: 'SIM-ROUTE-2',
        name: 'Secondary Evacuation Route',
        distance: 6.2 + Math.random() * 2,
        capacity: Math.floor(baseImpact * 1.0),
      },
    ],
    resourceRequirements: {
      ambulances: Math.ceil(params.intensity * 5),
      fireTrucks: Math.ceil(params.intensity * 3),
      rescueTeams: Math.ceil(params.intensity * 4),
    },
  };
};

export const fetchDisasterPredictions = async (location: { lat: number; lng: number }) => {
  try {
    const response = await axios.get(`${DSS_BACKEND_URL}/api/predictions`, {
      params: location,
    });
    return response.data;
  } catch (error) {
    console.error('Prediction API error:', error);
    return {
      flood: 0.65,
      earthquake: 0.23,
      fire: 0.45,
      cyclone: 0.38,
    };
  }
};