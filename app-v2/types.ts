export type SetupStatus = 'idle' | 'in-progress' | 'congrats' | 'completed' | 'skipped' | 'returning';

export interface SGTMState {
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  subStep: 'domain' | 'dns' | 'instructions' | 'verify';
  containerName: string;
  containerConfig: string;
  domain: string;
  subdomain: string;
}

export interface SignalsState {
  status: SetupStatus;
  currentStep: number;
  maxStepReached: number;
  subStep: 'pixel' | 'token' | 'domain' | 'dns';
  gatewayName: string;
  email: string;
  location: 'europe' | 'north-america';
  pixelId: string;
  accessToken: string;
  domain: string;
  subdomain: string;
}

export type Tab = 'overview' | 'sgtm' | 'signals' | 'cmp';
