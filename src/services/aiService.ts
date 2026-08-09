import { Customer, Property } from '../types';

export class AIService {
  static async scoreLead(customer: Customer) {
    const res = await fetch('/api/ai/lead-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer }),
    });
    if (!res.ok) throw new Error('AI lead scoring failed');
    return res.json();
  }

  static async matchProperties(customer: Customer, properties: Property[]) {
    const res = await fetch('/api/ai/match-properties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, properties }),
    });
    if (!res.ok) throw new Error('AI property matching failed');
    return res.json();
  }

  static async analyzeProperty(property: Property) {
    const res = await fetch('/api/ai/analyze-property', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ property }),
    });
    if (!res.ok) throw new Error('AI property analysis failed');
    return res.json();
  }

  static async generateContent(params: {
    context?: string;
    character?: string;
    action?: string;
    result?: string;
    property?: Property;
    customer?: Customer;
    platform?: string;
    customInstructions?: string;
  }) {
    const res = await fetch('/api/ai/content-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('AI content generation failed');
    return res.json();
  }

  static async generateSalesPlan(params: {
    targetIncome: number;
    timeframeMonths: number;
    location: string;
    propertyType: string;
    hoursPerDay: number;
  }) {
    const res = await fetch('/api/ai/sales-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('AI sales plan generation failed');
    return res.json();
  }

  static async processNaturalCRM(text: string, existingCustomers: Customer[], existingProperties: Property[]) {
    const res = await fetch('/api/ai/natural-crm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, existingCustomers, existingProperties }),
    });
    if (!res.ok) throw new Error('Natural language CRM processing failed');
    return res.json();
  }

  static async assistantChat(message: string, crmData: any, history?: any[]) {
    const res = await fetch('/api/ai/assistant-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, crmData, history }),
    });
    if (!res.ok) throw new Error('AI Assistant Chat failed');
    return res.json();
  }
}
