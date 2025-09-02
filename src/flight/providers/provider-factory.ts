import { TravelomatixAdapter } from './travelomatix.adapter';


export function createProviderAdapter(providerName?: string) {
  switch ((providerName || process.env.DEFAULT_PROVIDER)?.toLowerCase()) {
    case 'travelomatix':
      return new TravelomatixAdapter();
    default:
      return new TravelomatixAdapter();
  }
}
