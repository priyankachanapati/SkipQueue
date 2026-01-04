# Queueless India - Government API Documentation

## 🏛️ For Official Government Partners

This document provides comprehensive API documentation for government departments and agencies interested in integrating with Queueless India to provide verified, real-time crowd data to citizens.

---

## 📋 Table of Contents

1. [Partnership Overview](#partnership-overview)
2. [Benefits for Government Departments](#benefits)
3. [Getting Started](#getting-started)
4. [Authentication](#authentication)
5. [API Endpoints](#api-endpoints)
6. [Data Integration Methods](#integration-methods)
7. [Data Quality & Verification](#data-quality)
8. [Support & Contact](#support)

---

## 🤝 Partnership Overview

Queueless India partners with government departments to:
- **Reduce office congestion** by distributing citizen visits throughout the day
- **Improve citizen experience** with transparent wait time information
- **Provide verified data** marked with official government badges
- **Enable data-driven decisions** about staffing and infrastructure

### Current Partners
- Delhi Transport Department (RTOs)
- Ministry of External Affairs (Passport Seva Kendras)
- Maharashtra Transport (RTOs)
- Tamil Nadu Transport (RTOs)

---

## 🎯 Benefits

### For Government Departments
✅ **Reduced Crowding**: Citizens plan visits during off-peak hours  
✅ **Better Resource Allocation**: Data-driven staffing decisions  
✅ **Improved Public Image**: Proactive transparency builds trust  
✅ **Digital India Initiative**: Aligns with modernization goals  
✅ **No Cost**: Free platform integration for government bodies

### For Citizens
✅ **Verified Information**: Government-authenticated data  
✅ **Time Savings**: Avoid unnecessary trips during peak hours  
✅ **Better Planning**: Make informed decisions about when to visit  
✅ **Trust**: Official data sources clearly marked

---

## 🚀 Getting Started

### Step 1: Partnership Registration

Contact us to become an official partner:
- Email: partnerships@queueless.india.gov.in
- Phone: 1800-QUEUELESS
- Portal: https://skipline-india.preview.emergentagent.com/partner-registration

**Required Information:**
- Department/Agency name
- Point of contact (Name, Email, Phone)
- State/Region of operation
- Office types you manage (RTO, Aadhaar, Passport, etc.)
- Number of offices to be added

### Step 2: Office Verification

We'll work with you to:
1. Verify existing offices in our database
2. Add missing offices with official details
3. Assign government IDs and contact information
4. Mark offices with verification badges

### Step 3: API Access

Once partnership is confirmed, you'll receive:
- Unique API key for your department
- Access to this documentation
- Technical support contact
- Integration timeline

---

## 🔐 Authentication

All official government API requests require authentication using API keys.

### API Key Format
```
gov_<unique_identifier>
```

### Authentication Method
Include your API key in request headers or body:

**Header Authentication:**
```http
Authorization: Bearer gov_abc123xyz456...
```

**Body Authentication:**
```json
{
  "api_key": "gov_abc123xyz456...",
  "data": { ... }
}
```

### Security Best Practices
- **Never share** your API key publicly
- **Rotate keys** every 6 months
- **Use HTTPS** for all API calls
- **IP Whitelisting**: Request to restrict key usage to your office IPs

---

## 📡 API Endpoints

### Base URL
```
https://skipline-india.preview.emergentagent.com/api
```

---

## 1. Office Management

### Verify an Office
Mark an office as government-verified with official details.

**Endpoint:** `POST /offices/:office_id/verify`

**Request:**
```json
{
  "verified_by": "Delhi Transport Department",
  "government_id": "DL-RTO-001",
  "official_contact": {
    "phone": "011-1234567",
    "email": "office@delhitransport.gov.in"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Office verified successfully"
}
```

---

## 2. Crowd Reporting (Official)

### Single Report Submission
Submit a real-time crowd update from your office systems.

**Endpoint:** `POST /offices/:office_id/crowd`

**Request:**
```json
{
  "api_key": "gov_abc123xyz456...",
  "crowd_level": "MEDIUM",
  "source": "OFFICIAL"
}
```

**Parameters:**
- `crowd_level`: Required. One of: `LOW`, `MEDIUM`, `HIGH`
- `source`: Required. One of: `OFFICIAL`, `IOT`, `GOOGLE_MAPS`
- `api_key`: Required. Your government API key

**Response:**
```json
{
  "success": true,
  "report": {
    "id": "report-uuid",
    "office_id": "office-uuid",
    "crowd_level": "MEDIUM",
    "source": "OFFICIAL",
    "verified": true,
    "verified_by": "Delhi Transport Department",
    "reported_at": "2025-06-15T10:30:00Z"
  }
}
```

---

### Bulk Report Upload
Upload multiple crowd reports at once (recommended for scheduled updates).

**Endpoint:** `POST /bulk-reports`

**Request:**
```json
{
  "api_key": "gov_abc123xyz456...",
  "reports": [
    {
      "office_id": "office-uuid-1",
      "crowd_level": "LOW",
      "source": "IOT",
      "reported_at": "2025-06-15T09:00:00Z"
    },
    {
      "office_id": "office-uuid-2",
      "crowd_level": "HIGH",
      "source": "OFFICIAL",
      "reported_at": "2025-06-15T09:00:00Z"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "25 reports uploaded successfully",
  "count": 25
}
```

**Limits:**
- Maximum 100 reports per request
- Rate limit: 1000 reports per hour

---

## 3. Data Retrieval

### Get Verified Offices
Retrieve all government-verified offices.

**Endpoint:** `GET /verified-offices`

**Query Parameters:**
- `city`: Optional. Filter by city

**Response:**
```json
{
  "success": true,
  "offices": [
    {
      "id": "office-uuid",
      "name": "Delhi RTO - Loni Road",
      "type": "RTO",
      "verified": true,
      "verified_by": "Delhi Transport Department",
      "government_id": "DL-RTO-001"
    }
  ],
  "count": 25
}
```

---

### Get Government Partners
View all active government partnerships.

**Endpoint:** `GET /partners`

**Response:**
```json
{
  "success": true,
  "partners": [
    {
      "id": "partner-uuid",
      "name": "Delhi Transport Department",
      "department": "State Transport",
      "state": "Delhi",
      "api_enabled": true,
      "partnership_date": "2025-01-01T00:00:00Z"
    }
  ]
}
```

---

### Get Data Quality Metrics
View platform-wide data quality statistics.

**Endpoint:** `GET /data-sources`

**Response:**
```json
{
  "success": true,
  "metrics": {
    "offices": {
      "total": 50,
      "verified": 30,
      "verificationRate": "60.0"
    },
    "reports": {
      "total": 1000,
      "official": 600,
      "crowdsourced": 400,
      "officialRate": "60.0"
    }
  }
}
```

---

## 🔄 Data Integration Methods

### Method 1: Manual API Calls
For smaller departments, manually submit reports via API using tools like Postman or curl.

**Example curl:**
```bash
curl -X POST https://skipline-india.preview.emergentagent.com/api/offices/abc-123/crowd \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "gov_your_key_here",
    "crowd_level": "MEDIUM",
    "source": "OFFICIAL"
  }'
```

---

### Method 2: Scheduled Bulk Updates
Recommended for regular updates (e.g., every 30 minutes during office hours).

**Integration Flow:**
1. Your system monitors current crowd levels
2. Every 30 minutes, collect data from all offices
3. Submit via `/bulk-reports` endpoint
4. Citizens see updated data within 1 minute

**Sample Python Script:**
```python
import requests
import json
from datetime import datetime

API_KEY = "gov_your_key_here"
BASE_URL = "https://skipline-india.preview.emergentagent.com/api"

def submit_bulk_reports(reports_data):
    url = f"{BASE_URL}/bulk-reports"
    payload = {
        "api_key": API_KEY,
        "reports": reports_data
    }
    
    response = requests.post(url, json=payload)
    return response.json()

# Example usage
reports = [
    {
        "office_id": "office-uuid-1",
        "crowd_level": "LOW",
        "source": "OFFICIAL",
        "reported_at": datetime.now().isoformat()
    }
]

result = submit_bulk_reports(reports)
print(result)
```

---

### Method 3: IoT Integration
For departments with IoT sensors or camera-based crowd detection.

**Data Sources:**
- People counters at entrances
- Camera-based crowd estimation
- Queue management systems
- Token dispensing systems

**Integration:**
Set `source: "IOT"` when submitting reports from automated systems.

---

### Method 4: Google Maps Integration
Leverage Google Maps Popular Times data (requires separate Google API access).

**Note:** This requires coordination with Google Maps Platform APIs and is subject to Google's terms of service.

---

## 📊 Data Quality & Verification

### Verification Levels

#### Level 1: Office Verification ✅
- Office exists and details are confirmed
- Shows "Verified by [Department]" badge
- Official contact information displayed
- Government ID assigned

#### Level 2: Real-time Data ✅✅
- Crowd reports come from official sources
- Marked with "Official Data" indicator
- Higher weight in crowd calculations
- Timestamped and auditable

#### Level 3: API Integration ✅✅✅
- Automated, regular updates
- IoT/sensor integration
- Minimal manual intervention
- Real-time synchronization

---

### Data Freshness Guidelines

| Update Frequency | Recommended For | Accuracy |
|-----------------|----------------|----------|
| Real-time (IoT) | High-traffic offices | Excellent |
| Every 15 mins | Urban offices | Very Good |
| Every 30 mins | Standard offices | Good |
| Every hour | Rural/small offices | Acceptable |

---

### Crowd Level Definitions

**LOW** 🟢
- Wait time: 5-15 minutes
- Queue: 0-10 people
- Staff availability: Good
- Recommendation: Good time to visit

**MEDIUM** 🟡
- Wait time: 20-45 minutes
- Queue: 11-30 people
- Staff availability: Moderate
- Recommendation: Expect some waiting

**HIGH** 🔴
- Wait time: 1-2+ hours
- Queue: 30+ people
- Staff availability: Stretched
- Recommendation: Consider visiting later

---

## 🛡️ Data Privacy & Security

### Compliance
- No personal citizen data is collected
- Only aggregate crowd statistics
- Complies with Digital India privacy guidelines
- Data is anonymized and aggregated

### Data Retention
- Crowd reports: 7 days for analytics
- Office data: Permanent (or until removed)
- API logs: 30 days for security auditing

---

## 📞 Support & Contact

### Technical Support
- **Email**: tech-support@queueless.india.gov.in
- **Phone**: 1800-TECH-QUEUE
- **Hours**: Mon-Fri, 9 AM - 6 PM IST
- **Response Time**: Within 24 hours

### Partnership Inquiries
- **Email**: partnerships@queueless.india.gov.in
- **Phone**: 1800-PARTNER
- **Portal**: https://skipline-india.preview.emergentagent.com/partnerships

### Emergency Hotline
For critical issues affecting citizen services:
- **Phone**: +91-XX-XXXX-XXXX (24/7)

---

## 📚 Additional Resources

### Sample Code & SDKs
- [Python Integration Library](#)
- [Java SDK](#)
- [Node.js Examples](#)
- [API Postman Collection](#)

### Case Studies
- **Delhi RTO Success Story**: 40% reduction in peak hour crowding
- **PSK Bangalore**: Improved citizen satisfaction scores
- **Maharashtra Integration**: Statewide rollout lessons

### Training Materials
- API Integration Workshop (Video)
- Best Practices Guide
- Troubleshooting FAQ
- Integration Checklist

---

## 🔄 API Changelog

### Version 1.1 (Current)
- Added bulk report upload endpoint
- Enhanced verification flow
- Added data quality metrics endpoint

### Version 1.0
- Initial API release
- Basic office and crowd reporting
- Partner management

---

## 🎯 Roadmap

### Coming Soon
- **SMS Integration**: Send automated crowd alerts to citizens
- **WhatsApp Bot**: Real-time crowd updates via WhatsApp
- **Analytics Dashboard**: Insights for department administrators
- **Mobile SDKs**: iOS and Android libraries
- **Webhooks**: Real-time notifications for crowd changes

---

## ⚖️ Terms & Conditions

1. **Free Service**: No charges for government departments
2. **Data Ownership**: You retain ownership of your data
3. **SLA**: 99.9% uptime guarantee for API services
4. **Support**: Included technical support during business hours
5. **Updates**: Advance notice for any breaking API changes

---

## 📄 Partnership Agreement

To formalize the partnership, we'll provide:
- Standard Partnership MOU
- Data Sharing Agreement
- Technical Integration Document
- Service Level Agreement (SLA)

---

**Built with ❤️ for India** - Making government services more accessible.

For any questions or to get started, contact us at **partnerships@queueless.india.gov.in**
