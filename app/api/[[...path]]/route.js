import { MongoClient } from 'mongodb';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

let client;
let db;

async function connectDB() {
  if (db) return db;
  
  try {
    client = new MongoClient(process.env.MONGO_URL);
    await client.connect();
    db = client.db('queueless_india');
    console.log('✅ MongoDB connected');
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
}

// Sample offices data with verification status
const SAMPLE_OFFICES = [
  // Delhi - Some verified by government
  { id: uuidv4(), name: 'Delhi RTO - Loni Road', type: 'RTO', address: 'Loni Road, Shahdara', city: 'Delhi', state: 'Delhi', verified: true, verified_by: 'Delhi Transport Department', verified_at: new Date(), government_id: 'DL-RTO-001', official_contact: { phone: '011-1234567', email: 'loniroad.rto@delhi.gov.in' }, created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Seva Kendra - Connaught Place', type: 'Aadhaar Center', address: 'Block A, Connaught Place', city: 'Delhi', state: 'Delhi', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - Dwarka', type: 'Passport Seva Kendra', address: 'Sector 10, Dwarka', city: 'Delhi', state: 'Delhi', verified: true, verified_by: 'Ministry of External Affairs', verified_at: new Date(), government_id: 'PSK-DL-001', official_contact: { phone: '011-9876543', email: 'dwarka.psk@mea.gov.in' }, created_at: new Date() },
  
  // Mumbai - Some verified
  { id: uuidv4(), name: 'Mumbai RTO - Andheri', type: 'RTO', address: 'Andheri East', city: 'Mumbai', state: 'Maharashtra', verified: true, verified_by: 'Maharashtra Transport', verified_at: new Date(), government_id: 'MH-RTO-002', created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Center - Bandra', type: 'Aadhaar Center', address: 'Bandra West, Near Station', city: 'Mumbai', state: 'Maharashtra', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - BKC', type: 'Passport Seva Kendra', address: 'Bandra Kurla Complex', city: 'Mumbai', state: 'Maharashtra', verified: true, verified_by: 'Ministry of External Affairs', verified_at: new Date(), government_id: 'PSK-MH-001', created_at: new Date() },
  
  // Bangalore
  { id: uuidv4(), name: 'Bangalore RTO - Yeshwanthpur', type: 'RTO', address: 'Yeshwanthpur', city: 'Bangalore', state: 'Karnataka', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Center - Koramangala', type: 'Aadhaar Center', address: '5th Block, Koramangala', city: 'Bangalore', state: 'Karnataka', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - Marathahalli', type: 'Passport Seva Kendra', address: 'Marathahalli Outer Ring Road', city: 'Bangalore', state: 'Karnataka', verified: true, verified_by: 'Ministry of External Affairs', verified_at: new Date(), government_id: 'PSK-KA-001', created_at: new Date() },
  
  // Chennai
  { id: uuidv4(), name: 'Chennai RTO - Anna Nagar', type: 'RTO', address: 'Anna Nagar West', city: 'Chennai', state: 'Tamil Nadu', verified: true, verified_by: 'Tamil Nadu Transport', verified_at: new Date(), government_id: 'TN-RTO-001', created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Center - T Nagar', type: 'Aadhaar Center', address: 'T Nagar Main Road', city: 'Chennai', state: 'Tamil Nadu', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - Nungambakkam', type: 'Passport Seva Kendra', address: 'Nungambakkam High Road', city: 'Chennai', state: 'Tamil Nadu', verified: false, created_at: new Date() },
  
  // Hyderabad
  { id: uuidv4(), name: 'Hyderabad RTO - Khairatabad', type: 'RTO', address: 'Khairatabad', city: 'Hyderabad', state: 'Telangana', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Center - KPHB', type: 'Aadhaar Center', address: 'Kukatpally Housing Board', city: 'Hyderabad', state: 'Telangana', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - Begumpet', type: 'Passport Seva Kendra', address: 'Prakash Nagar, Begumpet', city: 'Hyderabad', state: 'Telangana', verified: true, verified_by: 'Ministry of External Affairs', verified_at: new Date(), government_id: 'PSK-TS-001', created_at: new Date() },
  
  // Kolkata
  { id: uuidv4(), name: 'Kolkata RTO - Salt Lake', type: 'RTO', address: 'Salt Lake Sector V', city: 'Kolkata', state: 'West Bengal', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Aadhaar Center - Park Street', type: 'Aadhaar Center', address: 'Park Street Area', city: 'Kolkata', state: 'West Bengal', verified: false, created_at: new Date() },
  { id: uuidv4(), name: 'Passport Seva Kendra - Rajarhat', type: 'Passport Seva Kendra', address: 'New Town, Rajarhat', city: 'Kolkata', state: 'West Bengal', verified: true, verified_by: 'Ministry of External Affairs', verified_at: new Date(), government_id: 'PSK-WB-001', created_at: new Date() }
];

async function initializeData() {
  const database = await connectDB();
  const offices = database.collection('offices');
  
  const count = await offices.countDocuments();
  if (count === 0) {
    await offices.insertMany(SAMPLE_OFFICES);
    console.log('✅ Sample offices initialized');
  }
  
  // Initialize government partners collection
  const partners = database.collection('government_partners');
  const partnerCount = await partners.countDocuments();
  if (partnerCount === 0) {
    await partners.insertMany([
      {
        id: uuidv4(),
        name: 'Delhi Transport Department',
        department: 'State Transport',
        state: 'Delhi',
        contact_email: 'admin@delhitransport.gov.in',
        contact_phone: '011-1234567',
        api_enabled: true,
        verified_offices_count: 0,
        partnership_date: new Date(),
        status: 'active'
      },
      {
        id: uuidv4(),
        name: 'Ministry of External Affairs',
        department: 'Passport Services',
        state: 'All India',
        contact_email: 'passportservices@mea.gov.in',
        contact_phone: '1800-PASSPORT',
        api_enabled: true,
        verified_offices_count: 0,
        partnership_date: new Date(),
        status: 'active'
      }
    ]);
    console.log('✅ Government partners initialized');
  }
}

// Initialize on startup
initializeData().catch(console.error);

export async function GET(request) {
  try {
    const database = await connectDB();
    const { pathname } = new URL(request.url);
    const path = pathname.replace('/api', '');
    
    // GET /api/offices - List all offices
    if (path === '/offices') {
      const { searchParams } = new URL(request.url);
      const city = searchParams.get('city');
      const type = searchParams.get('type');
      const search = searchParams.get('search');
      
      const query = {};
      if (city) query.city = city;
      if (type) query.type = type;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { city: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } }
        ];
      }
      
      const offices = await database.collection('offices')
        .find(query)
        .sort({ city: 1, name: 1 })
        .toArray();
      
      return NextResponse.json({ success: true, offices });
    }
    
    // GET /api/offices/:id - Get office details
    if (path.match(/^\/offices\/[^/]+$/)) {
      const id = path.split('/')[2];
      const office = await database.collection('offices').findOne({ id });
      
      if (!office) {
        return NextResponse.json({ success: false, error: 'Office not found' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true, office });
    }
    
    // GET /api/offices/:id/crowd - Get latest crowd data
    if (path.match(/^\/offices\/[^/]+\/crowd$/)) {
      const id = path.split('/')[2];
      
      // Get reports from last 2 hours
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const reports = await database.collection('crowd_reports')
        .find({ office_id: id, reported_at: { $gte: twoHoursAgo } })
        .sort({ reported_at: -1 })
        .limit(10)
        .toArray();
      
      let currentLevel = 'UNKNOWN';
      let lastUpdated = null;
      let estimatedWaitTime = 'N/A';
      
      if (reports.length > 0) {
        // Use most recent report
        currentLevel = reports[0].crowd_level;
        lastUpdated = reports[0].reported_at;
        
        // Calculate estimated wait time based on crowd level
        switch(currentLevel) {
          case 'LOW':
            estimatedWaitTime = '5-15 mins';
            break;
          case 'MEDIUM':
            estimatedWaitTime = '20-45 mins';
            break;
          case 'HIGH':
            estimatedWaitTime = '1-2 hours';
            break;
        }
      }
      
      return NextResponse.json({
        success: true,
        crowdData: {
          currentLevel,
          lastUpdated,
          estimatedWaitTime,
          recentReports: reports.length
        }
      });
    }
    
    // GET /api/stats - Dashboard stats
    if (path === '/stats') {
      const totalOffices = await database.collection('offices').countDocuments();
      const totalReports = await database.collection('crowd_reports').countDocuments();
      
      // Get unique cities
      const cities = await database.collection('offices').distinct('city');
      
      // Get reports from last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const reportsToday = await database.collection('crowd_reports')
        .countDocuments({ reported_at: { $gte: oneDayAgo } });
      
      return NextResponse.json({
        success: true,
        stats: {
          totalOffices,
          totalReports,
          cities: cities.length,
          reportsToday
        }
      });
    }
    
    // GET /api/cities - Get unique cities
    if (path === '/cities') {
      const cities = await database.collection('offices').distinct('city');
      return NextResponse.json({ success: true, cities: cities.sort() });
    }
    
    // GET /api/types - Get unique office types
    if (path === '/types') {
      const types = await database.collection('offices').distinct('type');
      return NextResponse.json({ success: true, types: types.sort() });
    }
    
    // GET /api/partners - Get government partners
    if (path === '/partners') {
      const partners = await database.collection('government_partners')
        .find({ status: 'active' })
        .sort({ name: 1 })
        .toArray();
      return NextResponse.json({ success: true, partners });
    }
    
    // GET /api/verified-offices - Get only verified offices
    if (path === '/verified-offices') {
      const { searchParams } = new URL(request.url);
      const city = searchParams.get('city');
      
      const query = { verified: true };
      if (city) query.city = city;
      
      const offices = await database.collection('offices')
        .find(query)
        .sort({ city: 1, name: 1 })
        .toArray();
      
      return NextResponse.json({ success: true, offices, count: offices.length });
    }
    
    // GET /api/data-sources - Get data quality metrics
    if (path === '/data-sources') {
      const totalOffices = await database.collection('offices').countDocuments();
      const verifiedOffices = await database.collection('offices').countDocuments({ verified: true });
      
      const totalReports = await database.collection('crowd_reports').countDocuments();
      const officialReports = await database.collection('crowd_reports').countDocuments({ 
        source: { $in: ['OFFICIAL', 'IOT', 'GOOGLE_MAPS'] } 
      });
      
      return NextResponse.json({
        success: true,
        metrics: {
          offices: {
            total: totalOffices,
            verified: verifiedOffices,
            verificationRate: totalOffices > 0 ? ((verifiedOffices / totalOffices) * 100).toFixed(1) : 0
          },
          reports: {
            total: totalReports,
            official: officialReports,
            crowdsourced: totalReports - officialReports,
            officialRate: totalReports > 0 ? ((officialReports / totalReports) * 100).toFixed(1) : 0
          }
        }
      });
    }
    
    return NextResponse.json({ success: false, error: 'Endpoint not found' }, { status: 404 });
    
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const database = await connectDB();
    const { pathname } = new URL(request.url);
    const path = pathname.replace('/api', '');
    const body = await request.json();
    
    // POST /api/offices - Add new office (admin)
    if (path === '/offices') {
      const { name, type, address, city, state } = body;
      
      if (!name || !type || !address || !city || !state) {
        return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
      }
      
      const newOffice = {
        id: uuidv4(),
        name,
        type,
        address,
        city,
        state,
        created_at: new Date()
      };
      
      await database.collection('offices').insertOne(newOffice);
      
      return NextResponse.json({ success: true, office: newOffice });
    }
    
    // POST /api/offices/:id/crowd - Report crowd level
    if (path.match(/^\/offices\/[^/]+\/crowd$/)) {
      const id = path.split('/')[2];
      const { crowd_level, source = 'CROWDSOURCED', api_key } = body;
      
      if (!crowd_level || !['LOW', 'MEDIUM', 'HIGH'].includes(crowd_level)) {
        return NextResponse.json({ success: false, error: 'Invalid crowd level' }, { status: 400 });
      }
      
      // Check if office exists
      const office = await database.collection('offices').findOne({ id });
      if (!office) {
        return NextResponse.json({ success: false, error: 'Office not found' }, { status: 404 });
      }
      
      // Verify API key for official reports
      let verified = false;
      let verified_by = null;
      if (source !== 'CROWDSOURCED' && api_key) {
        const apiKeyDoc = await database.collection('api_keys').findOne({ key: api_key, active: true });
        if (apiKeyDoc) {
          verified = true;
          verified_by = apiKeyDoc.partner_name;
        }
      }
      
      const newReport = {
        id: uuidv4(),
        office_id: id,
        crowd_level,
        source: source,
        verified: verified,
        verified_by: verified_by,
        reported_at: new Date()
      };
      
      await database.collection('crowd_reports').insertOne(newReport);
      
      return NextResponse.json({ success: true, report: newReport });
    }
    
    // POST /api/offices/:id/verify - Verify an office (admin)
    if (path.match(/^\/offices\/[^/]+\/verify$/)) {
      const id = path.split('/')[2];
      const { verified_by, government_id, official_contact } = body;
      
      if (!verified_by) {
        return NextResponse.json({ success: false, error: 'verified_by is required' }, { status: 400 });
      }
      
      const result = await database.collection('offices').updateOne(
        { id },
        { 
          $set: { 
            verified: true, 
            verified_by, 
            verified_at: new Date(),
            government_id: government_id || null,
            official_contact: official_contact || null
          } 
        }
      );
      
      if (result.matchedCount === 0) {
        return NextResponse.json({ success: false, error: 'Office not found' }, { status: 404 });
      }
      
      return NextResponse.json({ success: true, message: 'Office verified successfully' });
    }
    
    // POST /api/partners - Add government partner (admin)
    if (path === '/partners') {
      const { name, department, state, contact_email, contact_phone } = body;
      
      if (!name || !department || !state) {
        return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
      }
      
      const newPartner = {
        id: uuidv4(),
        name,
        department,
        state,
        contact_email,
        contact_phone,
        api_enabled: false,
        verified_offices_count: 0,
        partnership_date: new Date(),
        status: 'active'
      };
      
      await database.collection('government_partners').insertOne(newPartner);
      
      return NextResponse.json({ success: true, partner: newPartner });
    }
    
    // POST /api/partners/:id/api-key - Generate API key for partner (admin)
    if (path.match(/^\/partners\/[^/]+\/api-key$/)) {
      const partnerId = path.split('/')[2];
      
      const partner = await database.collection('government_partners').findOne({ id: partnerId });
      if (!partner) {
        return NextResponse.json({ success: false, error: 'Partner not found' }, { status: 404 });
      }
      
      // Generate API key
      const apiKey = `gov_${uuidv4().replace(/-/g, '')}`;
      
      await database.collection('api_keys').insertOne({
        id: uuidv4(),
        key: apiKey,
        partner_id: partnerId,
        partner_name: partner.name,
        created_at: new Date(),
        active: true
      });
      
      // Enable API for partner
      await database.collection('government_partners').updateOne(
        { id: partnerId },
        { $set: { api_enabled: true } }
      );
      
      return NextResponse.json({ success: true, api_key: apiKey, message: 'API key generated successfully' });
    }
    
    // POST /api/bulk-reports - Bulk upload reports from government sources
    if (path === '/bulk-reports') {
      const { reports, api_key } = body;
      
      if (!api_key) {
        return NextResponse.json({ success: false, error: 'API key required' }, { status: 401 });
      }
      
      // Verify API key
      const apiKeyDoc = await database.collection('api_keys').findOne({ key: api_key, active: true });
      if (!apiKeyDoc) {
        return NextResponse.json({ success: false, error: 'Invalid API key' }, { status: 401 });
      }
      
      if (!reports || !Array.isArray(reports) || reports.length === 0) {
        return NextResponse.json({ success: false, error: 'Reports array required' }, { status: 400 });
      }
      
      // Process bulk reports
      const processedReports = reports.map(report => ({
        id: uuidv4(),
        office_id: report.office_id,
        crowd_level: report.crowd_level,
        source: report.source || 'OFFICIAL',
        verified: true,
        verified_by: apiKeyDoc.partner_name,
        reported_at: report.reported_at ? new Date(report.reported_at) : new Date()
      }));
      
      await database.collection('crowd_reports').insertMany(processedReports);
      
      return NextResponse.json({ 
        success: true, 
        message: `${processedReports.length} reports uploaded successfully`,
        count: processedReports.length
      });
    }
    
    return NextResponse.json({ success: false, error: 'Endpoint not found' }, { status: 404 });
    
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const database = await connectDB();
    const { pathname } = new URL(request.url);
    const path = pathname.replace('/api', '');
    
    // DELETE /api/offices/:id - Delete office (admin)
    if (path.match(/^\/offices\/[^/]+$/)) {
      const id = path.split('/')[2];
      
      await database.collection('offices').deleteOne({ id });
      await database.collection('crowd_reports').deleteMany({ office_id: id });
      
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ success: false, error: 'Endpoint not found' }, { status: 404 });
    
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}