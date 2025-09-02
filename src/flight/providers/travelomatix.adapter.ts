import client from '../utils/axios-client';
import { ProviderAdapter } from './provider-adapter.interface';


export class TravelomatixAdapter implements ProviderAdapter {
  private base = (process.env.TRAVELOMATIX_BASE_URL || 'http://test.services.travelomatix.com/webservices/index.php/flight/service/Search').replace(/\/+$/, '');

  private auth = {
    System: process.env.TMX_SYSTEM || 'TestSys',
    DomainKey: process.env.TMX_DOMAINKEY || 'TMX3372451534825527Key',
    UserName: process.env.TMX_USERNAME || 'test@245',
    Password: process.env.TMX_PASSWORD || 'test245274',
   


  };
  private headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    apikey: process.env.TRAVELOMATIX_APIKEY || '',
    
  };
  

  private async post(path: string, payload: any) {
    const url = `${this.base}${path}`;
    const headers = {
    ...this.headers,                
    System: this.auth.System,
    DomainKey: this.auth.DomainKey,
    UserName: this.auth.UserName,
    Password: this.auth.Password,
  };
     console.log('TMX POST ->', url);
     console.log('TMX headers ->', headers);
     console.log('TMX payload.Authentication ->', payload?.Authentication);

    try {
      const { data } = await client.post(url, payload, { headers });
      return data;
    } catch (err: any) {
      
      console.error('Travelomatix API error ->', err.response?.status, err.response?.data || err.message);
      throw err;
    }
  }

  async search(payload: any) {
    
    if (typeof payload?.AdultCount === 'string') payload.AdultCount = Number(payload.AdultCount);
    if (typeof payload?.ChildCount === 'string') payload.ChildCount = Number(payload.ChildCount);
    if (typeof payload?.InfantCount === 'string') payload.InfantCount = Number(payload.InfantCount);

    
    const body = {
    Authentication: {
      System: this.auth.System,
      DomainKey: this.auth.DomainKey,
      UserName: this.auth.UserName,
      Password: this.auth.Password,
    },
    ...payload,
  };
    console.log('-> sending Authentication:', body.Authentication);
    return this.post('/webservices/index.php/flight/service/Search', body);
  }

  async fareRules(payload: any) {
    const body = { Authentication: this.auth, ...payload };
    return this.post('/webservices/index.php/flight/service/FareRules', body);
  }

  async updateFareQuote(payload: any) {
    const body = { Authentication: this.auth, ...payload };
    return this.post('/webservices/index.php/flight/service/UpdateFareQuote', body);
  }

  async extraServices(payload: any) {
    const body = { Authentication: this.auth, ...payload };
    return this.post('/webservices/index.php/flight/service/ExtraServices', body);
  }

  async commitBooking(payload: any) {
    const body = { Authentication: this.auth, ...payload };
    return this.post('/webservices/index.php/flight/service/CommitBooking', body);
  }
}
