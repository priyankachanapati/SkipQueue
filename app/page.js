'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Users, TrendingUp, Building2, FileText, CreditCard, AlertCircle, Plus, X, ShieldCheck, Award, Database, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [offices, setOffices] = useState([]);
  const [filteredOffices, setFilteredOffices] = useState([]);
  const [selectedOffice, setSelectedOffice] = useState(null);
  const [crowdData, setCrowdData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [cities, setCities] = useState([]);
  const [types, setTypes] = useState([]);
  const [stats, setStats] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [newOffice, setNewOffice] = useState({ name: '', type: '', address: '', city: '', state: '' });
  const [addOfficeOpen, setAddOfficeOpen] = useState(false);
  const [reportingOffice, setReportingOffice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState([]);
  const [dataMetrics, setDataMetrics] = useState(null);
  const [verifyOfficeId, setVerifyOfficeId] = useState(null);

  // Fetch initial data
  useEffect(() => {
    fetchStats();
    fetchCities();
    fetchTypes();
    fetchPartners();
    fetchDataMetrics();
  }, []);

  useEffect(() => {
    if (currentView === 'offices') {
      fetchOffices();
    }
  }, [currentView]);

  useEffect(() => {
    if (selectedOffice) {
      fetchCrowdData(selectedOffice.id);
    }
  }, [selectedOffice]);

  useEffect(() => {
    filterOffices();
  }, [offices, searchQuery, cityFilter, typeFilter]);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCities = async () => {
    try {
      const res = await fetch('/api/cities');
      const data = await res.json();
      if (data.success) {
        setCities(data.cities);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
    }
  };

  const fetchTypes = async () => {
    try {
      const res = await fetch('/api/types');
      const data = await res.json();
      if (data.success) {
        setTypes(data.types);
      }
    } catch (error) {
      console.error('Error fetching types:', error);
    }
  };
  
  const fetchPartners = async () => {
    try {
      const res = await fetch('/api/partners');
      const data = await res.json();
      if (data.success) {
        setPartners(data.partners);
      }
    } catch (error) {
      console.error('Error fetching partners:', error);
    }
  };
  
  const fetchDataMetrics = async () => {
    try {
      const res = await fetch('/api/data-sources');
      const data = await res.json();
      if (data.success) {
        setDataMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Error fetching data metrics:', error);
    }
  };

  const fetchOffices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/offices');
      const data = await res.json();
      if (data.success) {
        setOffices(data.offices);
      }
    } catch (error) {
      console.error('Error fetching offices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCrowdData = async (officeId) => {
    try {
      const res = await fetch(`/api/offices/${officeId}/crowd`);
      const data = await res.json();
      if (data.success) {
        setCrowdData(data.crowdData);
      }
    } catch (error) {
      console.error('Error fetching crowd data:', error);
    }
  };

  const filterOffices = () => {
    let filtered = [...offices];

    if (searchQuery) {
      filtered = filtered.filter(office =>
        office.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        office.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        office.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (cityFilter !== 'all') {
      filtered = filtered.filter(office => office.city === cityFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(office => office.type === typeFilter);
    }

    setFilteredOffices(filtered);
  };

  const handleReportCrowd = async (officeId, level) => {
    // Check localStorage for throttling
    const lastReport = localStorage.getItem(`report_${officeId}`);
    if (lastReport) {
      const timeDiff = Date.now() - parseInt(lastReport);
      if (timeDiff < 10 * 60 * 1000) { // 10 minutes
        alert('Please wait 10 minutes before reporting again for this office.');
        return;
      }
    }

    try {
      const res = await fetch(`/api/offices/${officeId}/crowd`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crowd_level: level })
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem(`report_${officeId}`, Date.now().toString());
        alert('Thank you for reporting! Your update helps others.');
        setReportingOffice(null);
        if (selectedOffice?.id === officeId) {
          fetchCrowdData(officeId);
        }
      }
    } catch (error) {
      console.error('Error reporting crowd:', error);
      alert('Failed to submit report. Please try again.');
    }
  };

  const handleAddOffice = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/offices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOffice)
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Office added successfully!');
        setNewOffice({ name: '', type: '', address: '', city: '', state: '' });
        setAddOfficeOpen(false);
        fetchOffices();
        fetchCities();
        fetchTypes();
        fetchStats();
      }
    } catch (error) {
      console.error('Error adding office:', error);
      alert('Failed to add office. Please try again.');
    }
  };

  const handleDeleteOffice = async (officeId) => {
    if (!confirm('Are you sure you want to delete this office?')) return;
    
    try {
      const res = await fetch(`/api/offices/${officeId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Office deleted successfully!');
        fetchOffices();
        setSelectedOffice(null);
      }
    } catch (error) {
      console.error('Error deleting office:', error);
      alert('Failed to delete office.');
    }
  };
  
  const handleVerifyOffice = async (officeId, verifiedBy) => {
    try {
      const res = await fetch(`/api/offices/${officeId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified_by: verifiedBy })
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Office verified successfully!');
        fetchOffices();
        if (selectedOffice?.id === officeId) {
          const updatedOffice = await fetch(`/api/offices/${officeId}`).then(r => r.json());
          if (updatedOffice.success) {
            setSelectedOffice(updatedOffice.office);
          }
        }
        setVerifyOfficeId(null);
      }
    } catch (error) {
      console.error('Error verifying office:', error);
      alert('Failed to verify office.');
    }
  };

  const getCrowdColor = (level) => {
    switch(level) {
      case 'LOW': return 'bg-green-500';
      case 'MEDIUM': return 'bg-yellow-500';
      case 'HIGH': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getCrowdBadgeVariant = (level) => {
    switch(level) {
      case 'LOW': return 'default';
      case 'MEDIUM': return 'secondary';
      case 'HIGH': return 'destructive';
      default: return 'outline';
    }
  };

  const getOfficeIcon = (type) => {
    switch(type) {
      case 'RTO': return <CreditCard className="h-5 w-5" />;
      case 'Aadhaar Center': return <FileText className="h-5 w-5" />;
      case 'Passport Seva Kendra': return <Building2 className="h-5 w-5" />;
      default: return <Building2 className="h-5 w-5" />;
    }
  };

  const formatLastUpdated = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const updated = new Date(date);
    const diffMs = now - updated;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  // Home View
  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Users className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Queueless India</h1>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setCurrentView('offices')}>
                Browse Offices
              </Button>
              <Button variant="ghost" onClick={() => setIsAdmin(!isAdmin)}>
                {isAdmin ? 'Exit Admin' : 'Admin'}
              </Button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <TrendingUp className="h-4 w-4" />
              Save hours of waiting time
            </div>
            
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Skip the Queue.<br />Save Your Time.
            </h2>
            
            <p className="text-xl text-gray-600 mb-8">
              Check real-time crowd levels at government offices across India before you visit.
              From RTOs to Aadhaar centers, know before you go.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button size="lg" onClick={() => setCurrentView('offices')} className="text-lg">
                <Search className="mr-2 h-5 w-5" />
                Find Your Office
              </Button>
              <Button size="lg" variant="outline" onClick={() => window.scrollTo({ top: document.querySelector('#how-it-works').offsetTop, behavior: 'smooth' })} className="text-lg">
                How It Works
              </Button>
            </div>

            {/* Stats */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                  <div className="text-3xl font-bold text-blue-600">{stats.totalOffices}</div>
                  <div className="text-sm text-gray-600">Offices</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                  <div className="text-3xl font-bold text-blue-600">{stats.cities}</div>
                  <div className="text-sm text-gray-600">Cities</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                  <div className="text-3xl font-bold text-blue-600">{stats.totalReports}</div>
                  <div className="text-sm text-gray-600">Reports</div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                  <div className="text-3xl font-bold text-blue-600">{stats.reportsToday}</div>
                  <div className="text-sm text-gray-600">Today</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Problem Statement */}
        <section className="bg-white py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">The Problem</h3>
                <p className="text-lg text-gray-600">
                  Every day, millions of Indians waste precious hours standing in queues at government offices.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <Card>
                  <CardHeader>
                    <Clock className="h-12 w-12 text-red-500 mb-2" />
                    <CardTitle>Wasted Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      Average wait time of 2-4 hours at peak times, affecting work and daily life.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <AlertCircle className="h-12 w-12 text-orange-500 mb-2" />
                    <CardTitle>No Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      Citizens have no way to know crowd levels before traveling to offices.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Users className="h-12 w-12 text-blue-500 mb-2" />
                    <CardTitle>Poor Experience</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">
                      Frustration, multiple visits, and loss of productivity for citizens.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">How Queueless India Works</h3>
                <p className="text-lg text-gray-600">
                  Simple, crowdsourced, and real-time
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">1</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">Search Your Office</h4>
                  <p className="text-gray-600">Find your nearest RTO, Aadhaar center, or passport office</p>
                </div>

                <div className="text-center">
                  <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">2</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">Check Crowd Level</h4>
                  <p className="text-gray-600">See real-time updates on crowd density and wait times</p>
                </div>

                <div className="text-center">
                  <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">3</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">Help Others</h4>
                  <p className="text-gray-600">Report crowd levels when you visit to keep data fresh</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Government Partnerships & Data Quality */}
        {(partners.length > 0 || dataMetrics) && (
          <section className="bg-gradient-to-r from-green-50 to-blue-50 py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <div className="text-center mb-12">
                  <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium mb-4">
                    <ShieldCheck className="h-4 w-4" />
                    Trusted & Verified Data
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">Government Partnerships</h3>
                  <p className="text-lg text-gray-600">
                    Working with official government departments for verified, accurate data
                  </p>
                </div>

                {/* Data Quality Metrics */}
                {dataMetrics && (
                  <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-5 w-5 text-blue-600" />
                          <CardTitle>Office Verification</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Verified Offices</span>
                            <span className="font-bold text-green-600">{dataMetrics.offices.verified} / {dataMetrics.offices.total}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full transition-all" 
                              style={{ width: `${dataMetrics.offices.verificationRate}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-gray-500">{dataMetrics.offices.verificationRate}% of offices government-verified</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Database className="h-5 w-5 text-blue-600" />
                          <CardTitle>Data Sources</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Official Reports</span>
                            <span className="font-bold text-blue-600">{dataMetrics.reports.official}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Crowdsourced</span>
                            <span className="font-bold text-orange-600">{dataMetrics.reports.crowdsourced}</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-2">
                            {dataMetrics.reports.officialRate}% from official government sources
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Partner List */}
                {partners.length > 0 && (
                  <div>
                    <h4 className="text-xl font-semibold text-center mb-6">Our Government Partners</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {partners.map(partner => (
                        <Card key={partner.id} className="border-2 border-green-100">
                          <CardContent className="pt-6">
                            <div className="flex items-start gap-3">
                              <div className="bg-green-100 p-2 rounded-lg">
                                <Award className="h-6 w-6 text-green-600" />
                              </div>
                              <div className="flex-1">
                                <h5 className="font-semibold text-gray-900">{partner.name}</h5>
                                <p className="text-sm text-gray-600">{partner.department}</p>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="outline">{partner.state}</Badge>
                                  {partner.api_enabled && (
                                    <Badge className="bg-blue-100 text-blue-800">
                                      <Database className="h-3 w-3 mr-1" />
                                      API Integrated
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Call to Action for Government Bodies */}
                <div className="mt-12 text-center bg-white rounded-lg p-8 shadow-sm border-2 border-blue-200">
                  <ShieldCheck className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">Are you a Government Department?</h4>
                  <p className="text-gray-600 mb-6">
                    Partner with us to provide verified, real-time data to citizens and reduce office congestion
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" className="bg-green-600 hover:bg-green-700">
                      <Award className="mr-2 h-5 w-5" />
                      Become a Partner
                    </Button>
                    <Button size="lg" variant="outline">
                      View API Documentation
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="bg-blue-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h3 className="text-3xl font-bold mb-4">Ready to Save Time?</h3>
            <p className="text-xl mb-8 opacity-90">Join thousands of Indians who are avoiding queues</p>
            <Button size="lg" variant="secondary" onClick={() => setCurrentView('offices')}>
              Get Started Now
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-400 py-8">
          <div className="container mx-auto px-4 text-center">
            <p>&copy; 2025 Queueless India. Making government services accessible.</p>
          </div>
        </footer>
      </div>
    );
  }

  // Offices Listing View
  if (currentView === 'offices' && !selectedOffice) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => setCurrentView('home')}>
                  ← Back to Home
                </Button>
                <div className="flex items-center gap-2">
                  <Users className="h-6 w-6 text-blue-600" />
                  <h1 className="text-xl font-bold text-gray-900">Government Offices</h1>
                </div>
              </div>
              {isAdmin && (
                <Dialog open={addOfficeOpen} onOpenChange={setAddOfficeOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Office
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Office</DialogTitle>
                      <DialogDescription>Add a government office to the system</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddOffice} className="space-y-4">
                      <div>
                        <Label>Office Name</Label>
                        <Input
                          required
                          value={newOffice.name}
                          onChange={(e) => setNewOffice({...newOffice, name: e.target.value})}
                          placeholder="Delhi RTO - Loni Road"
                        />
                      </div>
                      <div>
                        <Label>Type</Label>
                        <Input
                          required
                          value={newOffice.type}
                          onChange={(e) => setNewOffice({...newOffice, type: e.target.value})}
                          placeholder="RTO / Aadhaar Center / Passport Seva Kendra"
                        />
                      </div>
                      <div>
                        <Label>Address</Label>
                        <Input
                          required
                          value={newOffice.address}
                          onChange={(e) => setNewOffice({...newOffice, address: e.target.value})}
                          placeholder="Loni Road, Shahdara"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>City</Label>
                          <Input
                            required
                            value={newOffice.city}
                            onChange={(e) => setNewOffice({...newOffice, city: e.target.value})}
                            placeholder="Delhi"
                          />
                        </div>
                        <div>
                          <Label>State</Label>
                          <Input
                            required
                            value={newOffice.state}
                            onChange={(e) => setNewOffice({...newOffice, state: e.target.value})}
                            placeholder="Delhi"
                          />
                        </div>
                      </div>
                      <Button type="submit" className="w-full">Add Office</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by name, city, or address..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {cities.map(city => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {types.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        {/* Offices Grid */}
        <div className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading offices...</p>
            </div>
          ) : filteredOffices.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-600">No offices found</p>
              <p className="text-gray-500">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOffices.map(office => (
                <Card
                  key={office.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedOffice(office)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="mt-1">
                          {getOfficeIcon(office.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">{office.name}</CardTitle>
                            {office.verified && (
                              <ShieldCheck className="h-5 w-5 text-green-600" title={`Verified by ${office.verified_by}`} />
                            )}
                          </div>
                          <CardDescription>{office.type}</CardDescription>
                          {office.verified && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Verified by {office.verified_by}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="h-4 w-4" />
                        <span>{office.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{office.city}</Badge>
                        <Badge variant="outline">{office.state}</Badge>
                        {office.verified && (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      View Details →
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Office Detail View
  if (currentView === 'offices' && selectedOffice) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" onClick={() => setSelectedOffice(null)}>
              ← Back to Offices
            </Button>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Office Info */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    {getOfficeIcon(selectedOffice.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-2xl">{selectedOffice.name}</CardTitle>
                      {selectedOffice.verified && (
                        <ShieldCheck className="h-6 w-6 text-green-600" title={`Verified by ${selectedOffice.verified_by}`} />
                      )}
                    </div>
                    <CardDescription className="text-base mt-1">{selectedOffice.type}</CardDescription>
                    {selectedOffice.verified && (
                      <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2 text-green-800 font-medium">
                          <ShieldCheck className="h-4 w-4" />
                          <span>Government Verified Office</span>
                        </div>
                        <p className="text-sm text-green-700 mt-1">
                          Verified by {selectedOffice.verified_by}
                          {selectedOffice.government_id && ` • ID: ${selectedOffice.government_id}`}
                        </p>
                        {selectedOffice.official_contact && (
                          <div className="mt-2 text-xs text-green-700">
                            {selectedOffice.official_contact.phone && <div>📞 {selectedOffice.official_contact.phone}</div>}
                            {selectedOffice.official_contact.email && <div>✉️ {selectedOffice.official_contact.email}</div>}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    {!selectedOffice.verified && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setVerifyOfficeId(selectedOffice.id)}
                      >
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Verify
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteOffice(selectedOffice.id)}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-5 w-5" />
                  <span>{selectedOffice.address}, {selectedOffice.city}, {selectedOffice.state}</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Verification Dialog */}
          {verifyOfficeId && (
            <Dialog open={!!verifyOfficeId} onOpenChange={() => setVerifyOfficeId(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Verify Office</DialogTitle>
                  <DialogDescription>Select the government partner verifying this office</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {partners.map(partner => (
                    <Button
                      key={partner.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleVerifyOffice(verifyOfficeId, partner.name)}
                    >
                      <ShieldCheck className="mr-2 h-4 w-4" />
                      {partner.name} - {partner.department}
                    </Button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Crowd Status */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Current Crowd Status</CardTitle>
            </CardHeader>
            <CardContent>
              {crowdData ? (
                <div className="space-y-6">
                  {/* Crowd Level */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Crowd Level</span>
                      <span className="text-sm text-gray-500">
                        Updated {formatLastUpdated(crowdData.lastUpdated)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`w-4 h-4 rounded-full ${getCrowdColor(crowdData.currentLevel)}`}></div>
                      <Badge variant={getCrowdBadgeVariant(crowdData.currentLevel)} className="text-lg px-4 py-1">
                        {crowdData.currentLevel || 'UNKNOWN'}
                      </Badge>
                    </div>
                  </div>

                  {/* Wait Time */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-5 w-5 text-gray-600" />
                      <span className="text-sm text-gray-600">Estimated Wait Time</span>
                    </div>
                    <p className="text-2xl font-bold">{crowdData.estimatedWaitTime}</p>
                  </div>

                  {/* Report Count */}
                  <div className="text-sm text-gray-500">
                    Based on {crowdData.recentReports} recent report{crowdData.recentReports !== 1 ? 's' : ''}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No recent crowd data available</p>
                  <p className="text-sm text-gray-500 mt-1">Be the first to report!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Report Crowd */}
          <Card>
            <CardHeader>
              <CardTitle>Help Others - Report Current Crowd</CardTitle>
              <CardDescription>
                Are you at this office right now? Help others by reporting the current crowd level.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <Button
                  variant="outline"
                  className="h-24 flex flex-col gap-2 border-2 hover:border-green-500 hover:bg-green-50"
                  onClick={() => handleReportCrowd(selectedOffice.id, 'LOW')}
                >
                  <div className="w-6 h-6 rounded-full bg-green-500"></div>
                  <span className="font-semibold">Low</span>
                  <span className="text-xs text-gray-500">Few people</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col gap-2 border-2 hover:border-yellow-500 hover:bg-yellow-50"
                  onClick={() => handleReportCrowd(selectedOffice.id, 'MEDIUM')}
                >
                  <div className="w-6 h-6 rounded-full bg-yellow-500"></div>
                  <span className="font-semibold">Medium</span>
                  <span className="text-xs text-gray-500">Moderate wait</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col gap-2 border-2 hover:border-red-500 hover:bg-red-50"
                  onClick={() => handleReportCrowd(selectedOffice.id, 'HIGH')}
                >
                  <div className="w-6 h-6 rounded-full bg-red-500"></div>
                  <span className="font-semibold">High</span>
                  <span className="text-xs text-gray-500">Very crowded</span>
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-4 text-center">
                You can report once every 10 minutes per office
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}