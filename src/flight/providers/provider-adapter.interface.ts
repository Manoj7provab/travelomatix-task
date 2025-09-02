export interface ProviderAdapter {

  search(payload: any): Promise<any>;
  fareRules(payload: any): Promise<any>;
  updateFareQuote(payload: any): Promise<any>;
  extraServices(payload: any): Promise<any>;
  commitBooking(payload: any): Promise<any>;
  
}
