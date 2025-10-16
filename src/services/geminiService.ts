import axios from 'axios';
import { MOHALI_CHANDIGARH_KNOWLEDGE } from '../data/mohaliChandigarhDisasters';

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const sendDSSQuery = async (query: string, context?: string): Promise<string> => {
  // If no API key, return mock response
  if (!GEMINI_API_KEY) {
    return getMockDSSResponse(query);
  }

  try {
    const systemContext = `${MOHALI_CHANDIGARH_KNOWLEDGE}

You are an AI assistant specializing in disaster management for Mohali and Chandigarh region. 
Use the knowledge base above to provide accurate, location-specific disaster response recommendations.
Always consider local geography, infrastructure, and resources when providing advice.
Format responses with clear headers, bullet points, and actionable steps.`;

    const prompt = context 
      ? `${systemContext}\n\nAdditional Context: ${context}\n\nUser Query: ${query}\n\nProvide specific disaster response recommendations:`
      : `${systemContext}\n\nUser Query: ${query}\n\nProvide specific disaster response recommendations:`;

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: prompt,
          }],
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          topK: 40,
          topP: 0.95,
        },
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API error:', error);
    return getMockDSSResponse(query);
  }
};

const getMockDSSResponse = (query: string): string => {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.includes('evacuation') || lowerQuery.includes('route')) {
    return `**Optimal Evacuation Strategy:**

1. **Primary Route:** Sector 45 → NH-5 → Safe Zone A
   - Distance: 4.5 km
   - Estimated Time: 25 minutes
   - Capacity: 1,000 people

2. **Secondary Route:** Industrial Area → State Highway → Shelter B
   - Distance: 6.2 km
   - Estimated Time: 35 minutes
   - Capacity: 500 people

**Recommendations:**
- Deploy additional traffic control at major intersections
- Position medical teams at checkpoints
- Ensure 24/7 communication with all evacuation vehicles
- Prioritize elderly, children, and disabled persons

**Risk Assessment:** Medium risk due to current weather conditions. Monitor closely.`;
  }
  
  if (lowerQuery.includes('resource') || lowerQuery.includes('allocation')) {
    return `**Resource Allocation Strategy:**

**Current Status:**
- Ambulances: 75% utilized (15/20 active)
- Fire Trucks: 45% utilized (9/20 active)
- Rescue Teams: 70% utilized (14/20 active)

**Recommended Actions:**
1. Deploy 3 additional ambulances to Sector 45 (flood zone)
2. Position fire truck at Industrial Area Phase 2
3. Establish medical triage at Community Center Sector 42
4. Activate reserve rescue team for standby

**Priority Zones:**
- **Critical:** Sector 45 (flooding)
- **High:** Industrial Area (fire risk)
- **Medium:** Mohali District (earthquake monitoring)

**Supply Requirements:**
- Medical supplies: 500 units
- Emergency rations: 2,000 meals
- Water: 10,000 liters
- Blankets: 1,500 units`;
  }
  
  if (lowerQuery.includes('flood') || lowerQuery.includes('risk')) {
    return `**Flood Risk Assessment:**

**High Risk Zones:**
- Sector 45: 90% risk (low-lying area, heavy rainfall)
- Sector 38: 70% risk (near river, drainage issues)
- Industrial Area: 60% risk (poor drainage infrastructure)

**Mitigation Measures:**
1. Immediate evacuation of Sector 45 residents
2. Deploy pumps to critical drainage points
3. Activate flood barriers in vulnerable areas
4. Monitor water levels every 30 minutes
5. Issue red alert to residents via SMS and sirens

**Weather Forecast:**
- Next 6 hours: Heavy rainfall (50mm expected)
- Water level rising at 15cm/hour
- Peak expected in 4-5 hours

**Emergency Contacts:**
- Flood Control: Emergency activated
- Rescue Teams: On standby
- Medical Teams: 3 units deployed`;
  }
  
  return `**Disaster Response Analysis:**

Thank you for your query. Based on current conditions:

**Situation Overview:**
- 4 active emergency alerts
- 15 ambulances deployed
- 1,170 people evacuated to safe shelters
- Weather: Monitoring severe conditions

**Immediate Recommendations:**
1. Maintain heightened alert status
2. Ensure all emergency personnel are on standby
3. Keep communication channels open with all agencies
4. Monitor weather conditions continuously
5. Prepare additional resources for deployment

**Next Steps:**
- Review evacuation routes every 30 minutes
- Update shelter capacities in real-time
- Coordinate with local authorities
- Prepare for potential escalation

For specific recommendations, please provide more details about the situation or ask about evacuation routes, resource allocation, or risk assessment.`;
};