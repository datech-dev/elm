import { format, subDays, subMonths, addDays } from 'date-fns';

const today = new Date();
const fmt = (d) => format(d, 'yyyy-MM-dd');

export const SEED_PLANS = [
  { id: 'p1', name: 'Basic 30', speed: 30, dataLimit: 'Unlimited', validity: 'Monthly', price: 399, gst: 18, type: 'FTTH', description: '30 Mbps unlimited fiber plan', active: true, color: '#6366f1' },
  { id: 'p2', name: 'Silver 50', speed: 50, dataLimit: 'Unlimited', validity: 'Monthly', price: 599, gst: 18, type: 'FTTH', description: '50 Mbps unlimited fiber plan', active: true, color: '#22d3ee' },
  { id: 'p3', name: 'Gold 100', speed: 100, dataLimit: 'Unlimited', validity: 'Monthly', price: 799, gst: 18, type: 'FTTH', description: '100 Mbps premium fiber plan', active: true, color: '#f59e0b' },
  { id: 'p4', name: 'Platinum 200', speed: 200, dataLimit: 'Unlimited', validity: 'Monthly', price: 1199, gst: 18, type: 'FTTH', description: '200 Mbps ultra-fast fiber plan', active: true, color: '#10b981' },
  { id: 'p5', name: 'Business 500', speed: 500, dataLimit: 'Unlimited', validity: 'Monthly', price: 2499, gst: 18, type: 'Leased Line', description: '500 Mbps dedicated leased line', active: true, color: '#ec4899' },
  { id: 'p6', name: 'Student 20', speed: 20, dataLimit: '100GB', validity: 'Monthly', price: 249, gst: 18, type: 'FTTH', description: 'Affordable plan for students', active: true, color: '#8b5cf6' },
];

export const SEED_STAFF = [
  { id: 's1', name: 'Rajesh Kumar', mobile: '9876543210', email: 'rajesh@elmcomms.in', role: 'Admin', area: 'All Areas', joinDate: fmt(subMonths(today, 24)), active: true },
  { id: 's2', name: 'Murugan S', mobile: '9865432109', email: 'murugan@elmcomms.in', role: 'Technician', area: 'Coimbatore North', joinDate: fmt(subMonths(today, 18)), active: true },
  { id: 's3', name: 'Lakshmi Priya', mobile: '9754321098', email: 'lakshmi@elmcomms.in', role: 'Billing Agent', area: 'Coimbatore South', joinDate: fmt(subMonths(today, 12)), active: true },
  { id: 's4', name: 'Karthik R', mobile: '9643210987', email: 'karthik@elmcomms.in', role: 'Technician', area: 'Tirupur', joinDate: fmt(subMonths(today, 8)), active: true },
  { id: 's5', name: 'Priya Dharshini', mobile: '9532109876', email: 'priya@elmcomms.in', role: 'Support', area: 'Pollachi', joinDate: fmt(subMonths(today, 6)), active: true },
];

export const SEED_CUSTOMERS = [
  { id: 'c1', name: 'Anand Krishnan', mobile: '9876512345', email: 'anand@gmail.com', address: '12, Anna Nagar, Coimbatore', district: 'Coimbatore', pincode: '641001', planId: 'p3', status: 'Active', installDate: fmt(subMonths(today, 10)), ontSerial: 'HW-ONT-001A', aadhaar: 'XXXX-XXXX-1234', balance: 0 },
  { id: 'c2', name: 'Bharathi Devi', mobile: '9865423156', email: 'bharathi@yahoo.com', address: '45, RS Puram, Coimbatore', district: 'Coimbatore', pincode: '641002', planId: 'p2', status: 'Active', installDate: fmt(subMonths(today, 8)), ontSerial: 'HW-ONT-002B', aadhaar: 'XXXX-XXXX-5678', balance: 0 },
  { id: 'c3', name: 'Suresh Pandian', mobile: '9754312456', email: 'suresh@hotmail.com', address: '78, Gandhipuram, Coimbatore', district: 'Coimbatore', pincode: '641012', planId: 'p4', status: 'Active', installDate: fmt(subMonths(today, 6)), ontSerial: 'HW-ONT-003C', aadhaar: 'XXXX-XXXX-9012', balance: 599 },
  { id: 'c4', name: 'Meena Selvam', mobile: '9643213456', email: 'meena@gmail.com', address: '23, Tidel Park Road, Coimbatore', district: 'Coimbatore', pincode: '641014', planId: 'p1', status: 'Suspended', installDate: fmt(subMonths(today, 4)), ontSerial: 'HW-ONT-004D', aadhaar: 'XXXX-XXXX-3456', balance: 1196 },
  { id: 'c5', name: 'Vijayakumar T', mobile: '9532214567', email: 'vijay@gmail.com', address: '67, Peelamedu, Coimbatore', district: 'Coimbatore', pincode: '641004', planId: 'p5', status: 'Active', installDate: fmt(subMonths(today, 14)), ontSerial: 'HW-ONT-005E', aadhaar: 'XXXX-XXXX-7890', balance: 0 },
  { id: 'c6', name: 'Geetha Lakshmi', mobile: '9421315678', email: 'geetha@gmail.com', address: '34, Saravanampatti, Coimbatore', district: 'Coimbatore', pincode: '641035', planId: 'p6', status: 'Active', installDate: fmt(subMonths(today, 3)), ontSerial: 'HW-ONT-006F', aadhaar: 'XXXX-XXXX-2345', balance: 0 },
  { id: 'c7', name: 'Ramesh Babu', mobile: '9310416789', email: 'ramesh@gmail.com', address: '89, Tirupur Main Road, Tirupur', district: 'Tirupur', pincode: '641601', planId: 'p3', status: 'Active', installDate: fmt(subMonths(today, 7)), ontSerial: 'HW-ONT-007G', aadhaar: 'XXXX-XXXX-6789', balance: 0 },
  { id: 'c8', name: 'Nisha Priya', mobile: '9209517890', email: 'nisha@gmail.com', address: '12, Pollachi Town, Pollachi', district: 'Coimbatore', pincode: '642001', planId: 'p2', status: 'Disconnected', installDate: fmt(subMonths(today, 16)), ontSerial: 'HW-ONT-008H', aadhaar: 'XXXX-XXXX-0123', balance: 0 },
  { id: 'c9', name: 'Arjun Doss', mobile: '9098618901', email: 'arjun@gmail.com', address: '56, Ondipudur, Coimbatore', district: 'Coimbatore', pincode: '641016', planId: 'p4', status: 'Active', installDate: fmt(subMonths(today, 5)), ontSerial: 'HW-ONT-009I', aadhaar: 'XXXX-XXXX-4567', balance: 0 },
  { id: 'c10', name: 'Kavitha Rajan', mobile: '8987719012', email: 'kavitha@gmail.com', address: '23, Kinathukadavu, Pollachi', district: 'Coimbatore', pincode: '642109', planId: 'p1', status: 'Active', installDate: fmt(subMonths(today, 2)), ontSerial: 'HW-ONT-010J', aadhaar: 'XXXX-XXXX-8901', balance: 0 },
];

export const SEED_INVOICES = [
  { id: 'inv001', customerId: 'c1', planId: 'p3', amount: 799, gst: 143.82, total: 942.82, status: 'Paid', issueDate: fmt(subMonths(today, 1)), dueDate: fmt(subDays(today, 15)), paidDate: fmt(subDays(today, 20)), payMode: 'UPI', ref: 'UPI12345', month: format(subMonths(today, 1), 'MMM yyyy') },
  { id: 'inv002', customerId: 'c2', planId: 'p2', amount: 599, gst: 107.82, total: 706.82, status: 'Paid', issueDate: fmt(subMonths(today, 1)), dueDate: fmt(subDays(today, 15)), paidDate: fmt(subDays(today, 18)), payMode: 'Cash', ref: 'CASH001', month: format(subMonths(today, 1), 'MMM yyyy') },
  { id: 'inv003', customerId: 'c3', planId: 'p4', amount: 1199, gst: 215.82, total: 1414.82, status: 'Unpaid', issueDate: fmt(subDays(today, 5)), dueDate: fmt(addDays(today, 10)), paidDate: null, payMode: null, ref: null, month: format(today, 'MMM yyyy') },
  { id: 'inv004', customerId: 'c4', planId: 'p1', amount: 399, gst: 71.82, total: 470.82, status: 'Overdue', issueDate: fmt(subMonths(today, 2)), dueDate: fmt(subDays(today, 30)), paidDate: null, payMode: null, ref: null, month: format(subMonths(today, 2), 'MMM yyyy') },
  { id: 'inv005', customerId: 'c5', planId: 'p5', amount: 2499, gst: 449.82, total: 2948.82, status: 'Paid', issueDate: fmt(subMonths(today, 1)), dueDate: fmt(subDays(today, 15)), paidDate: fmt(subDays(today, 10)), payMode: 'Bank Transfer', ref: 'NEFT78901', month: format(subMonths(today, 1), 'MMM yyyy') },
  { id: 'inv006', customerId: 'c6', planId: 'p6', amount: 249, gst: 44.82, total: 293.82, status: 'Paid', issueDate: fmt(subMonths(today, 1)), dueDate: fmt(subDays(today, 15)), paidDate: fmt(subDays(today, 12)), payMode: 'UPI', ref: 'UPI23456', month: format(subMonths(today, 1), 'MMM yyyy') },
  { id: 'inv007', customerId: 'c7', planId: 'p3', amount: 799, gst: 143.82, total: 942.82, status: 'Unpaid', issueDate: fmt(subDays(today, 3)), dueDate: fmt(addDays(today, 12)), paidDate: null, payMode: null, ref: null, month: format(today, 'MMM yyyy') },
  { id: 'inv008', customerId: 'c9', planId: 'p4', amount: 1199, gst: 215.82, total: 1414.82, status: 'Paid', issueDate: fmt(subMonths(today, 1)), dueDate: fmt(subDays(today, 15)), paidDate: fmt(subDays(today, 8)), payMode: 'UPI', ref: 'UPI34567', month: format(subMonths(today, 1), 'MMM yyyy') },
  { id: 'inv009', customerId: 'c10', planId: 'p1', amount: 399, gst: 71.82, total: 470.82, status: 'Unpaid', issueDate: fmt(subDays(today, 2)), dueDate: fmt(addDays(today, 13)), paidDate: null, payMode: null, ref: null, month: format(today, 'MMM yyyy') },
  { id: 'inv010', customerId: 'c1', planId: 'p3', amount: 799, gst: 143.82, total: 942.82, status: 'Paid', issueDate: fmt(subMonths(today, 2)), dueDate: fmt(subDays(today, 45)), paidDate: fmt(subDays(today, 40)), payMode: 'Cash', ref: 'CASH002', month: format(subMonths(today, 2), 'MMM yyyy') },
];

export const SEED_COMPLAINTS = [
  { id: 'tkt001', customerId: 'c1', category: 'No Internet', description: 'No internet connectivity since morning. ONT light is blinking red.', priority: 'High', status: 'Open', assignedTo: 's2', createdAt: fmt(subDays(today, 2)), resolvedAt: null, notes: [], slaHours: 4 },
  { id: 'tkt002', customerId: 'c3', category: 'Slow Speed', description: 'Getting only 20 Mbps on 100 Mbps plan during peak hours.', priority: 'Medium', status: 'In Progress', assignedTo: 's4', createdAt: fmt(subDays(today, 3)), resolvedAt: null, notes: [{ text: 'Checked OLT port — congestion detected on uplink.', by: 's4', at: fmt(subDays(today, 2)) }], slaHours: 8 },
  { id: 'tkt003', customerId: 'c7', category: 'ONU Issue', description: 'ONU is not registering on OLT. Need replacement.', priority: 'High', status: 'Resolved', assignedTo: 's2', createdAt: fmt(subDays(today, 5)), resolvedAt: fmt(subDays(today, 4)), notes: [{ text: 'Replaced faulty ONT. Customer connection restored.', by: 's2', at: fmt(subDays(today, 4)) }], slaHours: 4 },
  { id: 'tkt004', customerId: 'c9', category: 'Billing Issue', description: 'Charged twice for this month. Please refund or adjust.', priority: 'Low', status: 'Resolved', assignedTo: 's3', createdAt: fmt(subDays(today, 7)), resolvedAt: fmt(subDays(today, 6)), notes: [{ text: 'Duplicate invoice voided. Credit adjusted.', by: 's3', at: fmt(subDays(today, 6)) }], slaHours: 24 },
  { id: 'tkt005', customerId: 'c2', category: 'Cable Damage', description: 'Fiber cable cut near the transformer. No service.', priority: 'High', status: 'In Progress', assignedTo: 's2', createdAt: fmt(subDays(today, 1)), resolvedAt: null, notes: [{ text: 'Cable splicing team dispatched.', by: 's2', at: fmt(today) }], slaHours: 4 },
];

export const SEED_OLTS = [
  { id: 'olt1', name: 'OLT-CBE-MAIN', location: 'Coimbatore Main POP', ipAddress: '192.168.1.1', uplinkSpeed: '10 Gbps', ports: 8, activeOnus: 62, status: 'Online', model: 'Huawei MA5800-X7' },
  { id: 'olt2', name: 'OLT-CBE-NORTH', location: 'Saravanampatti Node', ipAddress: '192.168.2.1', uplinkSpeed: '10 Gbps', ports: 4, activeOnus: 38, status: 'Online', model: 'ZTE C600' },
  { id: 'olt3', name: 'OLT-TPR-MAIN', location: 'Tirupur POP', ipAddress: '192.168.3.1', uplinkSpeed: '1 Gbps', ports: 4, activeOnus: 27, status: 'Online', model: 'Huawei MA5608T' },
  { id: 'olt4', name: 'OLT-PLC-MAIN', location: 'Pollachi Node', ipAddress: '192.168.4.1', uplinkSpeed: '1 Gbps', ports: 2, activeOnus: 15, status: 'Warning', model: 'ZTE C300' },
];

export const SEED_ONTS = [
  { id: 'ont1', serial: 'HW-ONT-001A', model: 'Huawei HG8245H', customerId: 'c1', status: 'Active', location: 'Customer Premises' },
  { id: 'ont2', serial: 'HW-ONT-002B', model: 'Huawei HG8245H', customerId: 'c2', status: 'Active', location: 'Customer Premises' },
  { id: 'ont3', serial: 'HW-ONT-003C', model: 'ZTE F601', customerId: 'c3', status: 'Active', location: 'Customer Premises' },
  { id: 'ont4', serial: 'HW-ONT-004D', model: 'Huawei HG8245H', customerId: 'c4', status: 'Inactive', location: 'Customer Premises' },
  { id: 'ont5', serial: 'HW-ONT-005E', model: 'ZTE F601', customerId: 'c5', status: 'Active', location: 'Customer Premises' },
  { id: 'ont6', serial: 'HW-ONT-006F', model: 'ZTE F601', customerId: 'c6', status: 'Active', location: 'Customer Premises' },
  { id: 'ont7', serial: 'HW-ONT-007G', model: 'Huawei HG8245H', customerId: 'c7', status: 'Active', location: 'Customer Premises' },
  { id: 'ont8', serial: 'HW-ONT-008H', model: 'Huawei HG8245H', customerId: 'c8', status: 'Inactive', location: 'Customer Premises' },
  { id: 'ont9', serial: 'HW-ONT-009I', model: 'ZTE F601', customerId: 'c9', status: 'Active', location: 'Customer Premises' },
  { id: 'ont10', serial: 'HW-ONT-010J', model: 'Huawei HG8245H', customerId: 'c10', status: 'Active', location: 'Customer Premises' },
  { id: 'ont11', serial: 'HW-ONT-SPARE1', model: 'ZTE F601', customerId: null, status: 'Spare', location: 'Warehouse' },
  { id: 'ont12', serial: 'HW-ONT-FAULTY1', model: 'Huawei HG8245H', customerId: null, status: 'Faulty', location: 'Warehouse' },
];

export const SEED_IP_POOLS = [
  { id: 'ip1', network: '192.168.10.0/24', gateway: '192.168.10.1', dns: '8.8.8.8', total: 254, used: 87, area: 'Coimbatore North' },
  { id: 'ip2', network: '192.168.20.0/24', gateway: '192.168.20.1', dns: '8.8.4.4', total: 254, used: 62, area: 'Coimbatore South' },
  { id: 'ip3', network: '192.168.30.0/24', gateway: '192.168.30.1', dns: '8.8.8.8', total: 254, used: 45, area: 'Tirupur' },
  { id: 'ip4', network: '192.168.40.0/24', gateway: '192.168.40.1', dns: '8.8.4.4', total: 254, used: 28, area: 'Pollachi' },
];

export const SEED_SETTINGS = {
  businessName: 'ELM Comms',
  tagline: 'Your Trusted Fiber ISP in Tamil Nadu',
  gstin: '33AAACE0000A1Z5',
  address: '15, Nehru Street, RS Puram, Coimbatore - 641002, Tamil Nadu',
  phone: '+91 98765 43210',
  email: 'support@elmcomms.in',
  website: 'www.elmcomms.in',
  gstRate: 18,
  cgst: 9,
  sgst: 9,
  invoicePrefix: 'ELM',
  dueDays: 15,
  lateFee: 50,
  currency: '₹',
};

export const REVENUE_HISTORY = [
  { month: 'Mar', revenue: 42500, target: 45000, customers: 58 },
  { month: 'Apr', revenue: 47200, target: 48000, customers: 63 },
  { month: 'May', revenue: 51800, target: 50000, customers: 69 },
  { month: 'Jun', revenue: 49300, target: 52000, customers: 71 },
  { month: 'Jul', revenue: 55600, target: 54000, customers: 76 },
  { month: 'Aug', revenue: 32100, target: 58000, customers: 80 },
];

export const SEED_ROLES = ['Admin', 'Technician', 'Billing Agent', 'Support'];

export const SEED_USERS = [
  { id: 'u1', name: 'Rajesh Kumar', username: 'admin', password: 'admin123', role: 'Admin', email: 'rajesh@elmcomms.in', phone: '9876543210', active: true },
  { id: 'u2', name: 'Murugan S', username: 'murugan', password: 'tech123', role: 'Technician', email: 'murugan@elmcomms.in', phone: '9865432109', active: true },
  { id: 'u3', name: 'Lakshmi Priya', username: 'lakshmi', password: 'billing123', role: 'Billing Agent', email: 'lakshmi@elmcomms.in', phone: '9754321098', active: true },
  { id: 'u4', name: 'Karthik R', username: 'karthik', password: 'tech123', role: 'Technician', email: 'karthik@elmcomms.in', phone: '9643210987', active: true },
  { id: 'u5', name: 'Priya Dharshini', username: 'priya', password: 'support123', role: 'Support', email: 'priya@elmcomms.in', phone: '9532109876', active: true },
];

export const SEED_ROLE_PERMISSIONS = {
  Admin: {
    '/': true, '/customers': true, '/plans': true, '/billing': true,
    '/complaints': true, '/network': true, '/staff': true,
    '/reports': true, '/settings': true, '/roles': true, '/profile': true,
  },
  Technician: {
    '/': true, '/customers': true, '/plans': false, '/billing': false,
    '/complaints': true, '/network': true, '/staff': false,
    '/reports': false, '/settings': false, '/roles': false, '/profile': true,
  },
  'Billing Agent': {
    '/': true, '/customers': true, '/plans': true, '/billing': true,
    '/complaints': true, '/network': false, '/staff': false,
    '/reports': true, '/settings': false, '/roles': false, '/profile': true,
  },
  Support: {
    '/': true, '/customers': true, '/plans': false, '/billing': false,
    '/complaints': true, '/network': false, '/staff': false,
    '/reports': false, '/settings': false, '/roles': false, '/profile': true,
  },
};
