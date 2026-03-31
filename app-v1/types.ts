export type SetupStatus = 'idle' | 'in-progress' | 'completed';

export interface SGTMState {
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  subStep: 'domain' | 'dns' | 'instructions' | 'verify';
  containerConfig: string;
  domain: string;
  subdomain: string;
}

export interface SignalsState {
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  subStep: 'info' | 'pipeline' | 'domain' | 'verify';
  gatewayName: string;
  location: 'europe' | 'north-america';
  pixelId: string;
  accessToken: string;
  domain: string;
  subdomain: string;
}

export type Tab = 'overview' | 'sgtm' | 'signals' | 'cmp';
