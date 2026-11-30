import React from 'react';
import {
  Users,
  Package,
  CalendarCheck,
  TrendingUp,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const revenueData = [
  { name: 'Jan', revenue: 12000, bookings: 45 },
  { name: 'Feb', revenue: 19000, bookings: 52 },
  { name: 'Mar', revenue: 15000, bookings: 48 },
  { name: 'Apr', revenue: 22000, bookings: 61 },
  { name: 'May', revenue: 30000, bookings: 75 },
  { name: 'Jun', revenue: 42500, bookings: 128 },
];

const packageDistribution = [
  { name: 'Ugnayan', value: 40, color: 'var(--color-emerald-400)' },
  { name: 'Sama', value: 25, color: 'var(--color-emerald-600)' },
  { name: 'Kapwa', value: 20, color: 'var(--color-emerald-700)' },
  { name: 'Others', value: 15, color: 'var(--color-gray-500)' },
];

const bookings = [
  { user: 'Juan Dela Cruz', pkg: 'Ugnayan Experience', date: '2 mins ago', status: 'Pending' },
  { user: 'Maria Clara', pkg: 'Custom Journey', date: '1 hour ago', status: 'Confirmed' },
  { user: 'Jose Rizal', pkg: 'Sama Stay', date: '3 hours ago', status: 'Confirmed' },
];

const AdminDashboard = () => (
  <div className="admin-page admin-dashboard space-y-7 pb-10 text-gray-100">
    <header className="admin-page-heading">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-100">Dashboard</h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-sm text-gray-400">Overview of reported activity and revenue.</p>
          <span className="rounded border border-gray-700 px-2 py-0.5 text-xs text-gray-400">Sample data</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="admin-control admin-control-secondary">Last 30 Days</button>
        <button className="admin-control admin-control-primary">Export Report</button>
      </div>
    </header>

    <section aria-label="Reported totals" className="admin-stat-strip">
      <StatCard title="Total Bookings" value="128" change="+12.5%" icon={<CalendarCheck />} />
      <StatCard title="Active Users" value="1,245" change="+3.2%" icon={<Users />} />
      <StatCard title="Total Packages" value="12" change="0%" icon={<Package />} />
      <StatCard title="Revenue" value="₱42,500" change="+8.4%" icon={<TrendingUp />} />
    </section>

    <div className="admin-dashboard-main">
      <section className="admin-panel admin-revenue-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Revenue growth</h2>
            <p>Monthly earnings vs booking volume</p>
          </div>
          <select aria-label="Revenue period" className="admin-control admin-control-secondary">
            <option>Yearly</option>
            <option>Monthly</option>
          </select>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-emerald-500)" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="var(--color-emerald-500)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-800)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-gray-500)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="var(--color-gray-500)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₱${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--color-gray-900)', border: '1px solid var(--color-gray-700)', borderRadius: '8px' }}
                itemStyle={{ color: 'var(--color-emerald-400)' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--color-emerald-400)" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="admin-panel admin-popularity-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Package popularity</h2>
            <p>Distribution of bookings by category</p>
          </div>
        </div>
        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={packageDistribution} cx="50%" cy="50%" innerRadius={54} outerRadius={76} paddingAngle={3} dataKey="value">
                {packageDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--color-gray-900)', border: '1px solid var(--color-gray-700)', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="admin-legend">
          {packageDistribution.map((pkg) => (
            <li key={pkg.name}>
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: pkg.color }} />
                <span>{pkg.name}</span>
              </span>
              <strong>{pkg.value}%</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>

    <div className="admin-dashboard-lower">
      <section className="admin-panel admin-activity-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Recent activity</h2>
            <p>Latest booking updates</p>
          </div>
          <button className="admin-text-action">View All</button>
        </div>
        <div className="admin-activity-list">
          {bookings.map((booking) => (
            <article key={booking.user} className="admin-activity-row">
              <div className="admin-initial" aria-hidden="true">{booking.user[0]}</div>
              <div className="min-w-0 flex-1">
                <h3>{booking.user}</h3>
                <p>{booking.pkg}</p>
              </div>
              <div className="admin-activity-meta">
                <span><Clock size={13} aria-hidden="true" />{booking.date}</span>
                <span className={`admin-status ${booking.status === 'Confirmed' ? 'admin-status-confirmed' : 'admin-status-pending'}`}>
                  {booking.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-panel admin-quick-actions">
        <div className="admin-panel-heading">
          <div>
            <h2>System management</h2>
            <p>Common admin tasks</p>
          </div>
        </div>
        <div className="admin-action-list">
          <ActionCard title="Add Package" icon={<Package size={18} />} desc="Create experience" color="admin-action-green" />
          <ActionCard title="New Activity" icon={<TrendingUp size={18} />} desc="Update custom list" color="admin-action-neutral" />
          <ActionCard title="User Logs" icon={<Users size={18} />} desc="View activity" color="admin-action-neutral" />
          <ActionCard title="Settings" icon={<ArrowUpRight size={18} />} desc="Site config" color="admin-action-neutral" />
        </div>
      </section>
    </div>
  </div>
);

const StatCard = ({ title, value, change, icon }) => (
  <article className="admin-stat">
    <div className="admin-stat-icon" aria-hidden="true">{icon}</div>
    <div className="min-w-0">
      <h2>{title}</h2>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="admin-stat-value">{value}</span>
        <span className={`admin-stat-change ${change.startsWith('+') ? 'text-emerald-400' : 'text-gray-500'}`}>{change}</span>
      </div>
    </div>
  </article>
);

const ActionCard = ({ title, icon, desc, color }) => (
  <button className={`admin-action ${color}`}>
    <span className="admin-action-icon" aria-hidden="true">{icon}</span>
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{title}</span>
      <span className="mt-0.5 block text-xs text-gray-500">{desc}</span>
    </span>
    <ArrowUpRight size={15} aria-hidden="true" className="text-gray-500" />
  </button>
);

export default AdminDashboard;
