import { BarChart3, Flame, Image, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface DashboardMetrics {
  totalScans: number;
  thisWeekScans: number;
  positiveFeedbackCount: number;
  positiveFeedbackPercent: string;
  negativeFeedbackCount: number;
  negativeFeedbackPercent: string;
  scanStreakDays: number;
}

interface UsageEvent {
  created_at: string;
  feedback: string | null;
}

export default function IDProDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalScans: 0,
    thisWeekScans: 0,
    positiveFeedbackCount: 0,
    positiveFeedbackPercent: '0%',
    negativeFeedbackCount: 0,
    negativeFeedbackPercent: '0%',
    scanStreakDays: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getChicagoDate = (utcDate: Date): Date => {
    const chicagoTime = new Date(utcDate.toLocaleString('en-US', { timeZone: 'America/Chicago' }));
    return chicagoTime;
  };

  const getMondayOfCurrentWeek = (): Date => {
    const now = new Date();
    const chicagoNow = getChicagoDate(now);
    const dayOfWeek = chicagoNow.getDay();
    const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const monday = new Date(chicagoNow);
    monday.setDate(chicagoNow.getDate() - daysFromMonday);
    monday.setHours(0, 0, 0, 0);

    return monday;
  };

  const getCalendarDate = (utcDateString: string): string => {
    const date = new Date(utcDateString);
    const chicagoDate = getChicagoDate(date);
    const year = chicagoDate.getFullYear();
    const month = String(chicagoDate.getMonth() + 1).padStart(2, '0');
    const day = String(chicagoDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const calculateMetrics = (events: UsageEvent[]): DashboardMetrics => {
    if (events.length === 0) {
      return {
        totalScans: 0,
        thisWeekScans: 0,
        positiveFeedbackCount: 0,
        positiveFeedbackPercent: '0%',
        negativeFeedbackCount: 0,
        negativeFeedbackPercent: '0%',
        scanStreakDays: 0,
      };
    }
    const userId = typeof window !== 'undefined'
      ? localStorage.getItem('toolbox_user_id')
      : null;
    const totalScans = events.length;
    const mondayThisWeek = getMondayOfCurrentWeek();

    const thisWeekScans = events.filter(event => {
      const eventDate = new Date(event.created_at);
      return eventDate >= mondayThisWeek;
    }).length;

    const positiveFeedbackCount = events.filter(event => event.feedback === 'up').length;
    const negativeFeedbackCount = events.filter(event => event.feedback === 'down').length;

    const positiveFeedbackPercent = totalScans > 0
      ? `${Math.round((positiveFeedbackCount / totalScans) * 100)}%`
      : '0%';

    const negativeFeedbackPercent = totalScans > 0
      ? `${Math.round((negativeFeedbackCount / totalScans) * 100)}%`
      : '0%';

    const dateGroups = new Map<string, boolean>();
    events.forEach(event => {
      const calendarDate = getCalendarDate(event.created_at);
      dateGroups.set(calendarDate, true);
    });

    const now = new Date();
    const chicagoToday = getChicagoDate(now);
    const todayStr = getCalendarDate(chicagoToday.toISOString());

    let scanStreakDays = 0;
    let currentDate = new Date(chicagoToday);

    if (!dateGroups.has(todayStr)) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    while (true) {
      const checkDate = getCalendarDate(currentDate.toISOString());
      if (dateGroups.has(checkDate)) {
        scanStreakDays++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      totalScans,
      thisWeekScans,
      positiveFeedbackCount,
      positiveFeedbackPercent,
      negativeFeedbackCount,
      negativeFeedbackPercent,
      scanStreakDays,
    };
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('usage_events')
          .select('created_at, feedback')
          .eq('user_id', localStorage.getItem('toolbox_user_id'))
          .order('created_at', { ascending: true });

        if (fetchError) {
          throw fetchError;
        }

        const calculatedMetrics = calculateMetrics(data || []);
        setMetrics(calculatedMetrics);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try refreshing the page.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">
              Overview of your P3 ID Pro scanning activity and insights
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 border-2 border-gray-200 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0"></div>
                  <div className="text-right">
                    <div className="h-8 w-16 bg-gray-200 rounded mb-1"></div>
                    <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Insights Coming Soon
              </h2>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                We're building out comprehensive analytics and insights for your scanning activity.
                In the meantime, start scanning equipment to build your history.
              </p>
              <a
                href="/idpro"
                className="inline-flex items-center px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors"
              >
                <Image className="w-5 h-5 mr-2" />
                Start New Scan
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">
            Overview of your P3 ID Pro scanning activity and insights
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-2 border-[#0078AE] transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Image className="w-6 h-6 text-[#0078AE]" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-1">{metrics.totalScans}</div>
                <div className="text-sm text-gray-600">Total Scans</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-2 border-[#0078AE] transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-6 h-6 text-[#0078AE]" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-1">{metrics.thisWeekScans}</div>
                <div className="text-sm text-gray-600">This Week</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-2 border-[#A4D65E] transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <ThumbsUp className="w-6 h-6 text-[#A4D65E]" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-1">{metrics.positiveFeedbackPercent}</div>
                <div className="text-sm text-gray-600">Positive Feedback</div>
                <div className="text-xs text-gray-500 mt-1">{metrics.positiveFeedbackCount} scans</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-2 border-red-500 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <ThumbsDown className="w-6 h-6 text-red-500" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-1">{metrics.negativeFeedbackPercent}</div>
                <div className="text-sm text-gray-600">Negative Feedback</div>
                <div className="text-xs text-gray-500 mt-1">{metrics.negativeFeedbackCount} scans</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-2 border-orange-500 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Flame className="w-6 h-6 text-orange-500" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {metrics.scanStreakDays} {metrics.scanStreakDays === 1 ? 'day' : 'days'}
                </div>
                <div className="text-sm text-gray-600">Scan Streak</div>
                <div className="text-xs text-gray-500 mt-1">
                  {metrics.scanStreakDays > 0 ? 'Keep it going!' : 'Start scanning!'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Insights Coming Soon
            </h2>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              We're building out comprehensive analytics and insights for your scanning activity.
              In the meantime, start scanning equipment to build your history.
            </p>
            <a
              href="/idpro"
              className="inline-flex items-center px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors"
            >
              <Image className="w-5 h-5 mr-2" />
              Start New Scan
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
