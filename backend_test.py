#!/usr/bin/env python3
"""
Queueless India Backend API Testing Script
Tests all API endpoints for the Queueless India application
"""

import requests
import json
import sys
from datetime import datetime

# Get base URL from environment
BASE_URL = "https://skipline-india.preview.emergentagent.com/api"

class QueuelessAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.test_results = []
        self.office_id = None  # Will store an office ID for testing
        self.created_office_id = None  # Will store created office ID for cleanup
        
    def log_result(self, test_name, success, message, response_data=None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        
    def test_get_stats(self):
        """Test GET /api/stats endpoint"""
        try:
            response = requests.get(f"{self.base_url}/stats", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'stats' in data:
                    stats = data['stats']
                    required_fields = ['totalOffices', 'totalReports', 'cities', 'reportsToday']
                    missing_fields = [field for field in required_fields if field not in stats]
                    
                    if not missing_fields:
                        self.log_result("GET /api/stats", True, 
                                      f"Stats retrieved successfully: {stats}", data)
                    else:
                        self.log_result("GET /api/stats", False, 
                                      f"Missing required fields: {missing_fields}", data)
                else:
                    self.log_result("GET /api/stats", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("GET /api/stats", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/stats", False, f"Exception: {str(e)}")
    
    def test_get_cities(self):
        """Test GET /api/cities endpoint"""
        try:
            response = requests.get(f"{self.base_url}/cities", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'cities' in data:
                    cities = data['cities']
                    if isinstance(cities, list) and len(cities) > 0:
                        self.log_result("GET /api/cities", True, 
                                      f"Cities retrieved: {cities}", data)
                    else:
                        self.log_result("GET /api/cities", False, 
                                      f"Empty or invalid cities list: {cities}", data)
                else:
                    self.log_result("GET /api/cities", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("GET /api/cities", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/cities", False, f"Exception: {str(e)}")
    
    def test_get_types(self):
        """Test GET /api/types endpoint"""
        try:
            response = requests.get(f"{self.base_url}/types", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'types' in data:
                    types = data['types']
                    if isinstance(types, list) and len(types) > 0:
                        self.log_result("GET /api/types", True, 
                                      f"Office types retrieved: {types}", data)
                    else:
                        self.log_result("GET /api/types", False, 
                                      f"Empty or invalid types list: {types}", data)
                else:
                    self.log_result("GET /api/types", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("GET /api/types", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/types", False, f"Exception: {str(e)}")
    
    def test_get_offices(self):
        """Test GET /api/offices endpoint with various query parameters"""
        try:
            # Test basic offices list
            response = requests.get(f"{self.base_url}/offices", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'offices' in data:
                    offices = data['offices']
                    if isinstance(offices, list) and len(offices) > 0:
                        # Store first office ID for later tests
                        self.office_id = offices[0].get('id')
                        self.log_result("GET /api/offices", True, 
                                      f"Retrieved {len(offices)} offices", data)
                        
                        # Test with city filter
                        self.test_offices_with_city_filter()
                        # Test with type filter
                        self.test_offices_with_type_filter()
                        # Test with search filter
                        self.test_offices_with_search_filter()
                        
                    else:
                        self.log_result("GET /api/offices", False, 
                                      f"Empty or invalid offices list: {offices}", data)
                else:
                    self.log_result("GET /api/offices", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("GET /api/offices", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices", False, f"Exception: {str(e)}")
    
    def test_offices_with_city_filter(self):
        """Test GET /api/offices with city filter"""
        try:
            response = requests.get(f"{self.base_url}/offices?city=Delhi", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'offices' in data:
                    offices = data['offices']
                    # Check if all offices are from Delhi
                    delhi_offices = [office for office in offices if office.get('city') == 'Delhi']
                    if len(delhi_offices) == len(offices):
                        self.log_result("GET /api/offices?city=Delhi", True, 
                                      f"City filter working: {len(offices)} Delhi offices")
                    else:
                        self.log_result("GET /api/offices?city=Delhi", False, 
                                      f"City filter not working properly")
                else:
                    self.log_result("GET /api/offices?city=Delhi", False, 
                                  f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/offices?city=Delhi", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices?city=Delhi", False, f"Exception: {str(e)}")
    
    def test_offices_with_type_filter(self):
        """Test GET /api/offices with type filter"""
        try:
            response = requests.get(f"{self.base_url}/offices?type=RTO", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'offices' in data:
                    offices = data['offices']
                    # Check if all offices are RTOs
                    rto_offices = [office for office in offices if office.get('type') == 'RTO']
                    if len(rto_offices) == len(offices):
                        self.log_result("GET /api/offices?type=RTO", True, 
                                      f"Type filter working: {len(offices)} RTO offices")
                    else:
                        self.log_result("GET /api/offices?type=RTO", False, 
                                      f"Type filter not working properly")
                else:
                    self.log_result("GET /api/offices?type=RTO", False, 
                                  f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/offices?type=RTO", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices?type=RTO", False, f"Exception: {str(e)}")
    
    def test_offices_with_search_filter(self):
        """Test GET /api/offices with search filter"""
        try:
            response = requests.get(f"{self.base_url}/offices?search=Aadhaar", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'offices' in data:
                    offices = data['offices']
                    # Check if search results contain "Aadhaar"
                    aadhaar_offices = [office for office in offices 
                                     if 'Aadhaar' in office.get('name', '') or 
                                        'Aadhaar' in office.get('type', '')]
                    if len(aadhaar_offices) > 0:
                        self.log_result("GET /api/offices?search=Aadhaar", True, 
                                      f"Search filter working: {len(aadhaar_offices)} Aadhaar offices found")
                    else:
                        self.log_result("GET /api/offices?search=Aadhaar", False, 
                                      f"Search filter not working - no Aadhaar offices found")
                else:
                    self.log_result("GET /api/offices?search=Aadhaar", False, 
                                  f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/offices?search=Aadhaar", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices?search=Aadhaar", False, f"Exception: {str(e)}")
    
    def test_get_office_by_id(self):
        """Test GET /api/offices/:id endpoint"""
        if not self.office_id:
            self.log_result("GET /api/offices/:id", False, "No office ID available for testing")
            return
            
        try:
            response = requests.get(f"{self.base_url}/offices/{self.office_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'office' in data:
                    office = data['office']
                    required_fields = ['id', 'name', 'type', 'address', 'city', 'state']
                    missing_fields = [field for field in required_fields if field not in office]
                    
                    if not missing_fields:
                        self.log_result("GET /api/offices/:id", True, 
                                      f"Office details retrieved: {office['name']}", data)
                    else:
                        self.log_result("GET /api/offices/:id", False, 
                                      f"Missing required fields: {missing_fields}", data)
                else:
                    self.log_result("GET /api/offices/:id", False, 
                                  f"Invalid response format: {data}", data)
            elif response.status_code == 404:
                self.log_result("GET /api/offices/:id", False, 
                              f"Office not found: {response.text}")
            else:
                self.log_result("GET /api/offices/:id", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices/:id", False, f"Exception: {str(e)}")
    
    def test_get_office_crowd(self):
        """Test GET /api/offices/:id/crowd endpoint"""
        if not self.office_id:
            self.log_result("GET /api/offices/:id/crowd", False, "No office ID available for testing")
            return
            
        try:
            response = requests.get(f"{self.base_url}/offices/{self.office_id}/crowd", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'crowdData' in data:
                    crowd_data = data['crowdData']
                    required_fields = ['currentLevel', 'lastUpdated', 'estimatedWaitTime', 'recentReports']
                    missing_fields = [field for field in required_fields if field not in crowd_data]
                    
                    if not missing_fields:
                        self.log_result("GET /api/offices/:id/crowd", True, 
                                      f"Crowd data retrieved: {crowd_data['currentLevel']}", data)
                    else:
                        self.log_result("GET /api/offices/:id/crowd", False, 
                                      f"Missing required fields: {missing_fields}", data)
                else:
                    self.log_result("GET /api/offices/:id/crowd", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("GET /api/offices/:id/crowd", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("GET /api/offices/:id/crowd", False, f"Exception: {str(e)}")
    
    def test_post_office_crowd(self):
        """Test POST /api/offices/:id/crowd endpoint"""
        if not self.office_id:
            self.log_result("POST /api/offices/:id/crowd", False, "No office ID available for testing")
            return
            
        try:
            # Test with valid crowd levels
            for crowd_level in ['LOW', 'MEDIUM', 'HIGH']:
                payload = {"crowd_level": crowd_level}
                response = requests.post(f"{self.base_url}/offices/{self.office_id}/crowd", 
                                       json=payload, timeout=10)
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success') and 'report' in data:
                        report = data['report']
                        if report.get('crowd_level') == crowd_level:
                            self.log_result(f"POST /api/offices/:id/crowd ({crowd_level})", True, 
                                          f"Crowd report created successfully", data)
                        else:
                            self.log_result(f"POST /api/offices/:id/crowd ({crowd_level})", False, 
                                          f"Crowd level mismatch in response", data)
                    else:
                        self.log_result(f"POST /api/offices/:id/crowd ({crowd_level})", False, 
                                      f"Invalid response format: {data}", data)
                else:
                    self.log_result(f"POST /api/offices/:id/crowd ({crowd_level})", False, 
                                  f"HTTP {response.status_code}: {response.text}")
            
            # Test with invalid crowd level
            payload = {"crowd_level": "INVALID"}
            response = requests.post(f"{self.base_url}/offices/{self.office_id}/crowd", 
                                   json=payload, timeout=10)
            
            if response.status_code == 400:
                self.log_result("POST /api/offices/:id/crowd (invalid)", True, 
                              "Invalid crowd level properly rejected")
            else:
                self.log_result("POST /api/offices/:id/crowd (invalid)", False, 
                              f"Invalid crowd level not properly rejected: {response.status_code}")
                
        except Exception as e:
            self.log_result("POST /api/offices/:id/crowd", False, f"Exception: {str(e)}")
    
    def test_post_office(self):
        """Test POST /api/offices endpoint"""
        try:
            payload = {
                "name": "Test RTO Delhi",
                "type": "RTO",
                "address": "Test Address, New Delhi",
                "city": "Delhi",
                "state": "Delhi"
            }
            
            response = requests.post(f"{self.base_url}/offices", json=payload, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'office' in data:
                    office = data['office']
                    self.created_office_id = office.get('id')  # Store for cleanup
                    required_fields = ['id', 'name', 'type', 'address', 'city', 'state']
                    missing_fields = [field for field in required_fields if field not in office]
                    
                    if not missing_fields:
                        self.log_result("POST /api/offices", True, 
                                      f"Office created successfully: {office['name']}", data)
                    else:
                        self.log_result("POST /api/offices", False, 
                                      f"Missing required fields in response: {missing_fields}", data)
                else:
                    self.log_result("POST /api/offices", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("POST /api/offices", False, 
                              f"HTTP {response.status_code}: {response.text}")
            
            # Test with missing required fields
            invalid_payload = {"name": "Incomplete Office"}
            response = requests.post(f"{self.base_url}/offices", json=invalid_payload, timeout=10)
            
            if response.status_code == 400:
                self.log_result("POST /api/offices (invalid)", True, 
                              "Missing fields properly rejected")
            else:
                self.log_result("POST /api/offices (invalid)", False, 
                              f"Missing fields not properly rejected: {response.status_code}")
                
        except Exception as e:
            self.log_result("POST /api/offices", False, f"Exception: {str(e)}")
    
    def test_delete_office(self):
        """Test DELETE /api/offices/:id endpoint"""
        if not self.created_office_id:
            self.log_result("DELETE /api/offices/:id", False, "No created office ID available for testing")
            return
            
        try:
            response = requests.delete(f"{self.base_url}/offices/{self.created_office_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_result("DELETE /api/offices/:id", True, 
                                  "Office deleted successfully", data)
                    
                    # Verify office is actually deleted
                    verify_response = requests.get(f"{self.base_url}/offices/{self.created_office_id}", timeout=10)
                    if verify_response.status_code == 404:
                        self.log_result("DELETE /api/offices/:id (verification)", True, 
                                      "Office deletion verified")
                    else:
                        self.log_result("DELETE /api/offices/:id (verification)", False, 
                                      "Office still exists after deletion")
                else:
                    self.log_result("DELETE /api/offices/:id", False, 
                                  f"Invalid response format: {data}", data)
            else:
                self.log_result("DELETE /api/offices/:id", False, 
                              f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_result("DELETE /api/offices/:id", False, f"Exception: {str(e)}")
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print(f"🚀 Starting Queueless India Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test all endpoints
        self.test_get_stats()
        self.test_get_cities()
        self.test_get_types()
        self.test_get_offices()
        self.test_get_office_by_id()
        self.test_get_office_crowd()
        self.test_post_office_crowd()
        self.test_post_office()
        self.test_delete_office()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if r['success']])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  ❌ {result['test']}: {result['message']}")
        
        return passed_tests, failed_tests, self.test_results

def main():
    """Main function to run tests"""
    tester = QueuelessAPITester()
    passed, failed, results = tester.run_all_tests()
    
    # Exit with error code if any tests failed
    sys.exit(0 if failed == 0 else 1)

if __name__ == "__main__":
    main()