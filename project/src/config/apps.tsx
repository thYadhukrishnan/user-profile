import { Brain, Gauge, Calculator } from 'lucide-react';
import { ReactNode } from 'react';

export interface AppNavItem {
  label: string;
  path: string;
}

export interface AppConfig {
  id: string;
  name: string;
  description: string;
  path: string;
  icon: ReactNode;
  status: 'active' | 'coming-soon' | 'pro';
  statusLabel?: string;
  navigation?: AppNavItem[];
}

export const apps: AppConfig[] = [
  {
    id: 'idpro',
    name: 'P3 ID Pro',
    description: 'Identify any HVAC equipment instantly with AI-powered image recognition',
    path: '/idpro',
    icon: <Brain className="w-6 h-6" />,
    status: 'active',
    navigation: [
      { label: 'Dashboard', path: '/idpro-dashboard' },
      { label: 'New Scan', path: '/idpro' },
      { label: 'History', path: '/idpro/history' }
    ]
  },
  {
    id: 'statpro',
    name: 'P3 Stat Pro',
    description: 'Advanced thermostat diagnostic and setup tool to troubleshoot systems',
    path: '/statpro',
    icon: <Gauge className="w-6 h-6" />,
    status: 'coming-soon',
    statusLabel: 'Not activated'
  },
  {
    id: 'repair-replace',
    name: 'Repair vs Replace',
    description: 'Instant analysis to help homeowners make informed HVAC decisions',
    path: '/repair-replace',
    icon: <Calculator className="w-6 h-6" />,
    status: 'coming-soon',
    statusLabel: 'Not activated'
  }
];

export function getAppByPath(pathname: string): AppConfig | undefined {
  return apps.find(app => pathname.startsWith(app.path));
}

export function getAppNavigation(pathname: string): AppNavItem[] | undefined {
  const app = getAppByPath(pathname);
  return app?.navigation;
}
