'use client';

import { useState } from 'react';

interface College {
  id: number;
  name: string;
  state: string;
  city: string;
  tuition: number;
  cost: number;
  acceptance: number;
  gpa: number;
}

export default function Home() {
  const [form, setForm] = useState({
    name: '',
    state: '',
    tuitionMin: '',
    tuitionMax: '',
    costMin: '',
    costMax: '',
    acceptanceMin: '',
    gpaMin: '',
  });
  const [results, setResults] = useState<College[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [filterText, setFilterText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const params = new URLSearchParams();
    if (form.name) params.append('school.name', form.name);
    if (form.state) params.append('school.state', form.state);
    if (form.tuitionMin || form.tuitionMax) {
      const range = `${form.tuitionMin || '0'}..${form.tuitionMax || '999999'}`;
      params.append('cost.tuition.in_state__range', range);
    }
    if (form.costMin || form.costMax) {
      const range = `${form.costMin || '0'}..${form.costMax || '999999'}`;
      params.append('cost.attendance.academic_year__range', range);
    }
    if (form.acceptanceMin) {
      params.append('admissions.admission_rate.overall__range', `${form.acceptanceMin}..1`);
    }
    if (form.gpaMin) {
      params.append('admissions.sat_scores.average.overall__range', `${form.gpaMin}..1600`);
    }
    params.append('fields', 'id,school.name,school.state,school.city,cost.tuition.in_state,cost.attendance.academic_year,admissions.admission_rate.overall,admissions.sat_scores.average.overall');
    const url = `https://api.data.gov/ed/collegescorecard/v1/schools.json?${params}`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      const colleges = data.results.map((r: any) => ({
        id: r.id,
        name: r['school.name'],
        state: r['school.state'],
        city: r['school.city'],
        tuition: r['cost.tuition.in_state'],
        cost: r['cost.attendance.academic_year'],
        acceptance: r['admissions.admission_rate.overall'],
        gpa: r['admissions.sat_scores.average.overall'],
      }));
      setResults(colleges);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const getSorter = (sortBy: string) => {
    switch (sortBy) {
      case 'name':
        return (a: College, b: College) => a.name.localeCompare(b.name);
      case 'tuition':
        return (a: College, b: College) => (a.tuition || 0) - (b.tuition || 0);
      case 'cost':
        return (a: College, b: College) => (a.cost || 0) - (b.cost || 0);
      case 'acceptance':
        return (a: College, b: College) => (a.acceptance || 0) - (b.acceptance || 0);
      case 'gpa':
        return (a: College, b: College) => (a.gpa || 0) - (b.gpa || 0);
      default:
        return (a: College, b: College) => 0;
    }
  };

  const displayedResults = results
    .filter(college => college.name.toLowerCase().includes(filterText.toLowerCase()))
    .sort(getSorter(sortBy));

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="relative h-64 bg-cover bg-center rounded-lg shadow-lg mb-8" style={{ backgroundImage: "url('https://source.unsplash.com/featured/?college,building')" }}>
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg"></div>
        <div className="relative z-10 flex items-center justify-center h-full">
          <h1 className="text-4xl font-bold text-white">College Finder</h1>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-6 rounded shadow">
        <input type="text" placeholder="College Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="text" placeholder="State" value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" placeholder="Min Tuition" value={form.tuitionMin} onChange={e => setForm({...form, tuitionMin: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" placeholder="Max Tuition" value={form.tuitionMax} onChange={e => setForm({...form, tuitionMax: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" placeholder="Min Full Cost" value={form.costMin} onChange={e => setForm({...form, costMin: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" placeholder="Max Full Cost" value={form.costMax} onChange={e => setForm({...form, costMax: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" step="0.01" placeholder="Min Acceptance Rate (0-1)" value={form.acceptanceMin} onChange={e => setForm({...form, acceptanceMin: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <input type="number" placeholder="Min Avg SAT Score" value={form.gpaMin} onChange={e => setForm({...form, gpaMin: e.target.value})} className="w-full mb-4 p-2 border text-blue-900" />
        <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded" disabled={loading}>{loading ? 'Searching...' : 'Search'}</button>
      </form>
      {results.length > 0 && (
        <div className="mt-4 max-w-md mx-auto bg-white p-4 rounded shadow">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-blue-900">Sort by:</label>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full p-2 border text-blue-900">
              <option value="name">Name</option>
              <option value="tuition">Tuition</option>
              <option value="cost">Full Cost</option>
              <option value="acceptance">Acceptance Rate</option>
              <option value="gpa">Avg SAT</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-blue-900">Filter by name:</label>
            <input type="text" placeholder="Type to filter..." value={filterText} onChange={e => setFilterText(e.target.value)} className="w-full p-2 border text-blue-900" />
          </div>
        </div>
      )}
      <div className="mt-8 max-w-4xl mx-auto">
        {displayedResults.map(college => (
          <div key={college.id} className="bg-white p-4 mb-4 rounded shadow">
            <h2 className="text-xl font-semibold text-blue-900">{college.name}</h2>
            <p className="text-blue-900">{college.city}, {college.state}</p>
            <p className="text-blue-900">Tuition: ${college.tuition?.toLocaleString()}</p>
            <p className="text-blue-900">Full Cost: ${college.cost?.toLocaleString()}</p>
            <p className="text-blue-900">Acceptance Rate: {(college.acceptance * 100)?.toFixed(1)}%</p>
            <p className="text-blue-900">Avg SAT: {college.gpa}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
