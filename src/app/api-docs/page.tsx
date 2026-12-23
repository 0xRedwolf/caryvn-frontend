'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Copy, Eye, EyeOff, KeyRound } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import DashboardShell from '@/components/dashboard/DashboardShell';

const API_ENDPOINT = 'https://www.caryvn.com/api/v2/';

// Supported actions
type Action =
  | 'services'
  | 'add'
  | 'status'
  | 'status_batch'
  | 'balance'
  | 'refill'
  | 'refill_status'
  | 'otp_services'
  | 'otp_rent'
  | 'otp_status'
  | 'otp_cancel';
type CodeLang = 'curl' | 'python' | 'javascript' | 'php';
type Group = 'smm' | 'otp';

interface ParamDef {
  name: string;
  type: string;
  required: boolean;
  desc: string;
  notes?: string;
}

interface ActionDoc {
  id: Action;
  label: string;
  shortDesc: string;
  fullDesc: string;
  method: 'POST';
  params: ParamDef[];
  response: string;
  curl: string;
  python: string;
  javascript: string;
  php: string;
}

const ACTION_DOCS: ActionDoc[] = [
  {
    id: 'services',
    label: 'List Services',
    shortDesc: 'Retrieve all 800+ active services with live rates',
    fullDesc: 'Returns all active SMM services available on Caryvn in standard SMM Panel v2 format. Rates are formatted per 1,000 units in Nigerian Naira (NGN).',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "services".' },
    ],
    response: `[
  {
    "service": 1,
    "name": "Instagram Followers [High Quality - Non Drop]",
    "type": "Default",
    "category": "Instagram Followers",
    "rate": "1500.00",
    "min": "50",
    "max": "50000",
    "refill": true,
    "cancel": false,
    "description": "High retention authentic followers. Starts within 5-15 mins.",
    "average_time": "12 minutes"
  },
  {
    "service": 42,
    "name": "TikTok Likes [Instant - Real Accounts]",
    "type": "Default",
    "category": "TikTok Likes",
    "rate": "850.00",
    "min": "100",
    "max": "100000",
    "refill": false,
    "cancel": false,
    "description": "Instant delivery. Safe for all video types.",
    "average_time": "4 minutes"
  }
]`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=services"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "services"
}

response = requests.post(url, data=payload)
services = response.json()
print(f"Loaded {len(services)} services.")
for s in services[:3]:
    print(f"[{s['service']}] {s['name']} - ₦{s['rate']} / 1k")`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "services"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const services = await response.json();
console.log("Services:", services);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "services"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$services = json_decode($response, true);
print_r($services);
?>`,
  },
  {
    id: 'add',
    label: 'Create Order',
    shortDesc: 'Place a new social media growth order',
    fullDesc: 'Places a new order for social media engagement. Automatically verifies URL syntax, checks minimum and maximum quantity constraints, and deducts the cost from your NGN wallet balance.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "add".' },
      { name: 'service', type: 'integer', required: true, desc: 'Numeric Service ID (from action=services).' },
      { name: 'link', type: 'string (url)', required: true, desc: 'Target profile or post URL (must be valid http:// or https://).' },
      { name: 'quantity', type: 'integer', required: true, desc: 'Number of units to deliver (within service min and max bounds).' },
      { name: 'comments', type: 'string', required: false, desc: 'Newline-separated custom comments (for comment services only, max 500 chars).' },
    ],
    response: `{
  "order": 14205
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=add" \\
  -d "service=1" \\
  -d "link=https://www.instagram.com/caryvn" \\
  -d "quantity=1000"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "add",
    "service": 1,
    "link": "https://www.instagram.com/caryvn",
    "quantity": 1000
    # Optional for comment services:
    # "comments": "Great work!\\nLove this post!\\nKeep growing!"
}

response = requests.post(url, data=payload)
data = response.json()
print("Created Order ID:", data.get("order"))`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "add",
  service: "1",
  link: "https://www.instagram.com/caryvn",
  quantity: "1000"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const result = await response.json();
console.log("Created Order ID:", result.order);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"      => "YOUR_API_KEY",
    "action"   => "add",
    "service"  => 1,
    "link"     => "https://www.instagram.com/caryvn",
    "quantity" => 1000
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
echo "Order ID: " . $result["order"];
?>`,
  },
  {
    id: 'status',
    label: 'Single Order Status',
    shortDesc: 'Track live fulfillment progress of one order',
    fullDesc: 'Fetches the current real-time delivery status, start count, remaining count, and charged amount for a specific order by numeric Order ID or UUID.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "status".' },
      { name: 'order', type: 'integer / uuid', required: true, desc: 'The order ID returned when the order was created.' },
    ],
    response: `{
  "charge": "1500.00",
  "start_count": "1240",
  "status": "In progress",
  "remains": "450",
  "currency": "NGN"
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=status" \\
  -d "order=14205"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "status",
    "order": 14205
}

response = requests.post(url, data=payload)
data = response.json()
print(f"Status: {data['status']} | Start: {data['start_count']} | Remains: {data['remains']}")`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "status",
  order: "14205"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const status = await response.json();
console.log("Order Status:", status);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "status",
    "order"  => 14205
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$status = json_decode($response, true);
print_r($status);
?>`,
  },
  {
    id: 'status_batch',
    label: 'Batch Orders Status',
    shortDesc: 'Query progress for multiple orders in one request',
    fullDesc: 'Check up to 100 orders in a single API call by passing comma-separated order IDs. Returns an associative object keyed by each order ID.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "status".' },
      { name: 'orders', type: 'string', required: true, desc: 'Comma-separated order IDs, e.g. "14205,14206,14207".' },
    ],
    response: `{
  "14205": {
    "charge": "1500.00",
    "start_count": "1240",
    "status": "Completed",
    "remains": "0",
    "currency": "NGN"
  },
  "14206": {
    "charge": "850.00",
    "start_count": "512",
    "status": "In progress",
    "remains": "200",
    "currency": "NGN"
  },
  "14207": {
    "error": "Incorrect order ID"
  }
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=status" \\
  -d "orders=14205,14206,14207"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "status",
    "orders": "14205,14206,14207"
}

response = requests.post(url, data=payload)
batch_results = response.json()
for order_id, info in batch_results.items():
    print(f"Order #{order_id}: {info.get('status', info.get('error'))}")`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "status",
  orders: "14205,14206,14207"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const batchResults = await response.json();
console.log("Batch Results:", batchResults);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "status",
    "orders" => "14205,14206,14207"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$batchResults = json_decode($response, true);
print_r($batchResults);
?>`,
  },
  {
    id: 'balance',
    label: 'Check Balance',
    shortDesc: 'Query current wallet balance in Nigerian Naira',
    fullDesc: 'Returns the authenticated account current real-time available wallet balance and currency code (NGN).',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "balance".' },
    ],
    response: `{
  "balance": "48750.00",
  "currency": "NGN"
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=balance"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "balance"
}

response = requests.post(url, data=payload)
data = response.json()
print(f"Current Balance: ₦{data['balance']} {data['currency']}")`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "balance"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const data = await response.json();
console.log(\`Balance: ₦\${data.balance} \${data.currency}\`);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "balance"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
echo "Balance: ₦" . $data["balance"] . " " . $data["currency"];
?>`,
  },
  {
    id: 'refill',
    label: 'Request Refill',
    shortDesc: 'Trigger automatic refill for dropped orders',
    fullDesc: 'Requests an automated refill for a completed order if followers or likes drop. The service must have refill enabled (refill: true), and the order must be in Completed status.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "refill".' },
      { name: 'order', type: 'integer / uuid', required: true, desc: 'The completed order ID to refill.' },
    ],
    response: `{
  "refill": 894
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=refill" \\
  -d "order=14205"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "refill",
    "order": 14205
}

response = requests.post(url, data=payload)
data = response.json()
print("Refill ID:", data.get("refill"))`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "refill",
  order: "14205"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const result = await response.json();
console.log("Refill ID:", result.refill);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "refill",
    "order"  => 14205
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
echo "Refill ID: " . $result["refill"];
?>`,
  },
  {
    id: 'refill_status',
    label: 'Refill Status',
    shortDesc: 'Track status of a refill request',
    fullDesc: 'Check the current progress of a refill by passing a single refill ID (refill=) or multiple comma-separated IDs (refills=).',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "refill_status".' },
      { name: 'refill', type: 'integer', required: false, desc: 'Single refill ID.' },
      { name: 'refills', type: 'string', required: false, desc: 'Comma-separated refill IDs e.g. "894,895".' },
    ],
    response: `{
  "status": "Completed"
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=refill_status" \\
  -d "refill=894"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "refill_status",
    "refill": 894
}

response = requests.post(url, data=payload)
data = response.json()
print("Refill Status:", data.get("status"))`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "refill_status",
  refill: "894"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const result = await response.json();
console.log("Refill Status:", result.status);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "refill_status",
    "refill" => 894
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
echo "Refill Status: " . $result["status"];
?>`,
  },
  {
    id: 'otp_services',
    label: 'OTP Services',
    shortDesc: 'List virtual-number services and prices for a country',
    fullDesc: 'Returns the virtual phone-number services available for SMS verification in a country, with Caryvn retail pricing in Nigerian Naira (NGN). Use the returned service id with action=otp_rent.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "otp_services".' },
      { name: 'country', type: 'string', required: false, desc: 'ISO 3166-1 alpha-2 country code. Defaults to "US".' },
      { name: 'provider', type: 'string', required: false, desc: 'Number pool: "global" (default), "usa" or "globalv2".' },
      { name: 'service', type: 'string', required: false, desc: 'Optional service filter, e.g. "whatsapp".' },
    ],
    response: `{
  "status": "success",
  "country": "US",
  "provider": "global",
  "services": [
    {
      "service_id": "whatsapp",
      "service_name": "WhatsApp",
      "price": 745.00,
      "count": 128,
      "success_rate": 96.5,
      "pool_id": "1",
      "pool_name": "Global Route #1",
      "provider": "global"
    }
  ]
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=otp_services" \\
  -d "country=US"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "otp_services",
    "country": "US",
    "provider": "global"
}

response = requests.post(url, data=payload)
data = response.json()
for s in data["services"][:5]:
    print(f"{s['service_id']} - NGN {s['price']} ({s.get('count', 0)} available)")`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "otp_services",
  country: "US",
  provider: "global"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const data = await response.json();
console.log("OTP services:", data.services);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"      => "YOUR_API_KEY",
    "action"   => "otp_services",
    "country"  => "US",
    "provider" => "global"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
print_r($result["services"]);
?>`,
  },
  {
    id: 'otp_rent',
    label: 'Rent Number',
    shortDesc: 'Rent a virtual number for SMS OTP verification',
    fullDesc: 'Atomically charges your NGN wallet and rents a short-term virtual phone number. The number is active for 15 minutes; use action=otp_status to poll for the SMS code. If no SMS arrives before expiry, the charge is refunded automatically.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "otp_rent".' },
      { name: 'country', type: 'string', required: true, desc: 'ISO country code, e.g. "US".' },
      { name: 'service', type: 'string', required: true, desc: 'Service id from action=otp_services, e.g. "whatsapp".' },
      { name: 'service_name', type: 'string', required: false, desc: 'Display name stored on the order, e.g. "WhatsApp".' },
      { name: 'provider', type: 'string', required: false, desc: 'Number pool. Defaults to "global".' },
      { name: 'pool', type: 'string', required: false, desc: 'Optional upstream pool id from action=otp_services.' },
    ],
    response: `{
  "status": "success",
  "message": "Number rented successfully! Waiting for incoming SMS.",
  "order": {
    "id": "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11",
    "phone_number": "+16468829410",
    "country": "US",
    "service_id": "whatsapp",
    "service_name": "WhatsApp",
    "provider": "global",
    "user_charge": "745.00",
    "status": "PENDING",
    "formatted_status": "Pending (Listening for SMS)",
    "sms_code": null,
    "full_sms": "",
    "expires_at": "2026-12-22T22:00:00Z",
    "created_at": "2026-12-22T21:45:00Z"
  }
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=otp_rent" \\
  -d "country=US" \\
  -d "service=whatsapp" \\
  -d "service_name=WhatsApp"`,
    python: `import requests

url = "${API_ENDPOINT}"
payload = {
    "key": "YOUR_API_KEY",
    "action": "otp_rent",
    "country": "US",
    "service": "whatsapp",
    "service_name": "WhatsApp"
}

response = requests.post(url, data=payload)
data = response.json()
print("Number:", data["order"]["phone_number"])
print("Order ID:", data["order"]["id"])`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "otp_rent",
  country: "US",
  service: "whatsapp",
  service_name: "WhatsApp"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const data = await response.json();
console.log("Number:", data.order.phone_number, "Order:", data.order.id);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"          => "YOUR_API_KEY",
    "action"       => "otp_rent",
    "country"      => "US",
    "service"      => "whatsapp",
    "service_name" => "WhatsApp"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
echo $result["order"]["phone_number"];
?>`,
  },
  {
    id: 'otp_status',
    label: 'OTP Status',
    shortDesc: 'Poll an OTP order for status and the SMS code',
    fullDesc: 'Checks the OTP order with the provider and returns the latest status. While PENDING, poll every 3-5 seconds. When status becomes RECEIVED, the sms_code and full_sms fields hold the verification code and the full message text. Cancellation is allowed after 2 minutes.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "otp_status".' },
      { name: 'order', type: 'string (uuid)', required: true, desc: 'The order id returned by action=otp_rent.' },
    ],
    response: `{
  "status": "success",
  "order": {
    "id": "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11",
    "phone_number": "+16468829410",
    "country": "US",
    "service_id": "whatsapp",
    "service_name": "WhatsApp",
    "provider": "global",
    "user_charge": "745.00",
    "status": "RECEIVED",
    "formatted_status": "Received (Code Delivered)",
    "sms_code": "849204",
    "full_sms": "Your WhatsApp code is 849204. Do not share it.",
    "expires_at": "2026-12-22T22:00:00Z",
    "received_at": "2026-12-22T21:45:42Z",
    "created_at": "2026-12-22T21:45:00Z"
  }
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=otp_status" \\
  -d "order=6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"`,
    python: `import time, requests

url = "${API_ENDPOINT}"
order_id = "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"

for _ in range(40):
    response = requests.post(url, data={
        "key": "YOUR_API_KEY",
        "action": "otp_status",
        "order": order_id
    })
    order = response.json()["order"]
    if order["status"] == "RECEIVED":
        print("Code:", order["sms_code"])
        break
    time.sleep(3)`,
    javascript: `const url = "${API_ENDPOINT}";
const orderId = "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11";

const poll = async () => {
  const body = new URLSearchParams({
    key: "YOUR_API_KEY",
    action: "otp_status",
    order: orderId
  });
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  const { order } = await response.json();
  if (order.status === "RECEIVED") console.log("Code:", order.sms_code);
  else setTimeout(poll, 3000);
};

poll();`,
    php: `<?php
$url = "${API_ENDPOINT}";
$orderId = "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11";

for ($i = 0; $i < 40; $i++) {
    $data = [
        "key"    => "YOUR_API_KEY",
        "action" => "otp_status",
        "order"  => $orderId
    ];
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $result = json_decode(curl_exec($ch), true);
    curl_close($ch);

    if ($result["order"]["status"] === "RECEIVED") {
        echo "Code: " . $result["order"]["sms_code"];
        break;
    }
    sleep(3);
}
?>`,
  },
  {
    id: 'otp_cancel',
    label: 'Cancel Number',
    shortDesc: 'Cancel a pending number and refund in full',
    fullDesc: 'Cancels a PENDING virtual-number rental and refunds 100% of the charge to your NGN wallet. Available after 2 minutes of waiting. The provider is checked first; if the SMS has already arrived the order is completed instead and no refund is issued.',
    method: 'POST',
    params: [
      { name: 'key', type: 'string', required: true, desc: 'Your account API key.' },
      { name: 'action', type: 'string', required: true, desc: 'Must be "otp_cancel".' },
      { name: 'order', type: 'string (uuid)', required: true, desc: 'The order id returned by action=otp_rent.' },
    ],
    response: `{
  "status": "success",
  "message": "Order canceled. Your wallet balance has been 100% refunded.",
  "order": {
    "id": "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11",
    "status": "CANCELED",
    "formatted_status": "Canceled (Refunded)",
    "refunded_at": "2026-12-22T21:47:10Z"
  }
}`,
    curl: `curl -X POST "${API_ENDPOINT}" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "key=YOUR_API_KEY" \\
  -d "action=otp_cancel" \\
  -d "order=6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"`,
    python: `import requests

url = "${API_ENDPOINT}"
response = requests.post(url, data={
    "key": "YOUR_API_KEY",
    "action": "otp_cancel",
    "order": "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"
})
print(response.json()["message"])`,
    javascript: `const url = "${API_ENDPOINT}";
const body = new URLSearchParams({
  key: "YOUR_API_KEY",
  action: "otp_cancel",
  order: "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"
});

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body
});

const data = await response.json();
console.log(data.message);`,
    php: `<?php
$url = "${API_ENDPOINT}";
$data = [
    "key"    => "YOUR_API_KEY",
    "action" => "otp_cancel",
    "order"  => "6b0f1f9e-6d1a-4a66-9a1f-1f2f4f2a9c11"
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
echo $result["message"];
?>`,
  },
];

const ERROR_LIST = [
  { code: '401', error: 'Invalid API key.', meaning: 'API key is missing, incorrect, or disabled.' },
  { code: '400', error: 'Missing required parameter: service', meaning: 'The service parameter was omitted from action=add.' },
  { code: '400', error: 'Parameter "link" must be a valid http:// or https:// URL', meaning: 'The destination link is malformed or missing scheme.' },
  { code: '400', error: 'Minimum quantity for this service is X', meaning: 'Quantity requested is below the required threshold.' },
  { code: '400', error: 'Maximum quantity for this service is X', meaning: 'Quantity requested exceeds the upper limit for this service.' },
  { code: '400', error: 'Insufficient balance.', meaning: 'Your NGN wallet balance is lower than the order cost.' },
  { code: '400', error: 'You already have an active order for this link + service combination.', meaning: 'Duplicate order lock. Wait for current order to complete.' },
  { code: '400', error: 'This service does not support refills', meaning: 'Refill requested for an order whose service has refill=false.' },
  { code: '400', error: 'Order must be completed before requesting a refill', meaning: 'Refill requested before the order reached Completed status.' },
  { code: '429', error: 'Too many requests. Please wait a moment...', meaning: 'Rate limit exceeded (max 200 requests/minute per key).' },
];

function CodeDisplay({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="cv-terminal">
      <div className="cv-term-bar">
        <div className="flex items-center gap-2">
          <span className="cv-traffic" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="cv-card-title">{language}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="cv-copy-btn cursor-pointer"
          aria-label={copied ? 'Copied' : `Copy ${language} code`}
        >
          {copied ? <Check size={13} strokeWidth={2.4} aria-hidden="true" /> : <Copy size={13} strokeWidth={2} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="cv-code" style={{ margin: 0 }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function groupOf(doc: ActionDoc): Group {
  return doc.id.startsWith('otp_') ? 'otp' : 'smm';
}

export default function ApiDocsPage() {
  const { user, isAuthenticated } = useAuth();
  const [activeAction, setActiveAction] = useState<Action>('services');
  const [activeLang, setActiveLang] = useState<CodeLang>('curl');
  const [keyVisible, setKeyVisible] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const apiKey = (user as { api_key?: string } | null)?.api_key;
  const currentActionDoc = ACTION_DOCS.find((a) => a.id === activeAction) || ACTION_DOCS[0];
  const smmDocs = ACTION_DOCS.filter((d) => groupOf(d) === 'smm');
  const otpDocs = ACTION_DOCS.filter((d) => groupOf(d) === 'otp');

  const handleCopyKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const content = (
    <div className="cv-api-docs">
      {/* Header */}
      <header className="cv-page-head cv-api-head">
        <div className="cv-container">
          <Link href="/" className="cv-back-link">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            Back to home
          </Link>
          <div className="cv-eyebrow">
            <span className="cv-dot-live" style={{ width: 6, height: 6 }} />
            SMM Panel v2 · live &amp; operational
          </div>
          <h1 className="cv-h1 cv-page-title">
            Developer &amp; Reseller <span className="cv-accent">API.</span>
          </h1>
          <p className="cv-lead">
            One endpoint for social growth orders and virtual numbers. Place orders, read live
            delivery status, trigger refills, rent numbers and read SMS codes with a single API key.
          </p>

          <div className="cv-api-endpoint-bar">
            <span className="cv-status-200 cv-status-pill cv-mono">POST</span>
            <code className="cv-mono cv-api-endpoint">{API_ENDPOINT}</code>
            <span className="cv-small">
              Format: <code className="cv-inline-code">application/x-www-form-urlencoded</code>
            </span>
          </div>
        </div>
      </header>

      <section className="cv-page-body" style={{ paddingTop: 40 }}>
        <div className="cv-container cv-api-layout">
          {/* Sticky action nav */}
          <aside className="cv-api-nav" aria-label="API actions">
            <div className="cv-api-key-card">
              {isAuthenticated ? (
                apiKey ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="cv-kicker flex items-center gap-1.5">
                        <KeyRound size={12} strokeWidth={2.2} aria-hidden="true" />
                        Your API key
                      </span>
                      <span className="cv-chip cv-chip-mint">active</span>
                    </div>
                    <div className="cv-api-key-row">
                      <code className="cv-mono cv-api-key-value">
                        {keyVisible ? apiKey : '••••••••••••••••••••••••'}
                      </code>
                      <button
                        type="button"
                        onClick={() => setKeyVisible(!keyVisible)}
                        className="cv-icon-btn cursor-pointer"
                        aria-label={keyVisible ? 'Hide API key' : 'Reveal API key'}
                        title={keyVisible ? 'Hide' : 'Reveal'}
                      >
                        {keyVisible ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
                      </button>
                    </div>
                    <div className="cv-api-key-actions">
                      <button type="button" onClick={handleCopyKey} className="cv-btn cv-btn-primary cv-btn-sm">
                        {copiedKey ? 'Copied' : 'Copy key'}
                      </button>
                      <Link href="/dashboard/settings" className="cv-btn cv-btn-ghost cv-btn-sm">
                        Settings
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="cv-kicker">Your API key</span>
                    <p className="cv-small" style={{ margin: '8px 0 14px' }}>
                      No API key generated yet.
                    </p>
                    <Link href="/dashboard/settings" className="cv-btn cv-btn-primary cv-btn-sm">
                      Generate key
                      <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                    </Link>
                  </>
                )
              ) : (
                <>
                  <span className="cv-kicker">Get an API key</span>
                  <p className="cv-small" style={{ margin: '8px 0 14px' }}>
                    Create an account or log in to get your dedicated API key instantly.
                  </p>
                  <div className="cv-api-key-actions">
                    <Link href="/register" className="cv-btn cv-btn-primary cv-btn-sm">
                      Create account
                    </Link>
                    <Link href="/login" className="cv-btn cv-btn-ghost cv-btn-sm">
                      Log in
                    </Link>
                  </div>
                </>
              )}
            </div>

            <nav className="cv-api-actions">
              <span className="cv-kicker cv-api-group-label">Social services</span>
              {smmDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveAction(doc.id)}
                  aria-current={activeAction === doc.id ? 'true' : undefined}
                  className={`cv-api-action ${activeAction === doc.id ? 'is-active' : ''}`}
                >
                  <span className="cv-api-action-label">{doc.label}</span>
                  <span className="cv-api-action-id cv-mono">action={doc.id}</span>
                </button>
              ))}
              <span className="cv-kicker cv-api-group-label" style={{ marginTop: 14 }}>
                Virtual numbers · OTP
              </span>
              {otpDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveAction(doc.id)}
                  aria-current={activeAction === doc.id ? 'true' : undefined}
                  className={`cv-api-action ${activeAction === doc.id ? 'is-active' : ''}`}
                >
                  <span className="cv-api-action-label">{doc.label}</span>
                  <span className="cv-api-action-id cv-mono">action={doc.id}</span>
                </button>
              ))}
            </nav>

            <nav className="cv-api-anchors" aria-label="Guides">
              <span className="cv-kicker cv-api-group-label">Guides</span>
              {[
                { href: '#authentication', label: 'Authentication & key usage' },
                { href: '#currency', label: 'Currency & pricing (NGN)' },
                { href: '#virtual-numbers', label: 'Virtual numbers & OTP' },
                { href: '#errors', label: 'Error codes' },
                { href: '#limits', label: 'Rate limits & concurrency' },
              ].map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main detail */}
          <div className="cv-api-main">
            {/* Mobile action tabs */}
            <div className="cv-api-mobile-tabs scrollbar-none">
              {ACTION_DOCS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveAction(doc.id)}
                  className={`cv-api-mobile-tab ${activeAction === doc.id ? 'is-active' : ''}`}
                >
                  {doc.label}
                </button>
              ))}
            </div>

            <article className="cv-panel cv-api-detail">
              <div className="cv-api-detail-head">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="cv-status-200 cv-status-pill cv-mono">{currentActionDoc.method}</span>
                    <code className="cv-mono cv-small">action={currentActionDoc.id}</code>
                  </div>
                  <h2 className="cv-h3" style={{ marginTop: 10, fontSize: '1.5rem' }}>
                    {currentActionDoc.label}
                  </h2>
                </div>

                <div className="cv-lang-tabs" role="tablist" aria-label="Code language">
                  {(['curl', 'python', 'javascript', 'php'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={activeLang === lang}
                      onClick={() => setActiveLang(lang)}
                      className={`cv-lang-tab ${activeLang === lang ? 'is-active' : ''}`}
                    >
                      {lang === 'curl' ? 'cURL' : lang === 'python' ? 'Python' : lang === 'javascript' ? 'Node' : 'PHP'}
                    </button>
                  ))}
                </div>
              </div>

              <p className="cv-body" style={{ fontSize: '0.9375rem' }}>
                {currentActionDoc.fullDesc}
              </p>

              <div>
                <h3 className="cv-kicker" style={{ marginBottom: 10 }}>Request parameters</h3>
                <div className="cv-table-wrap">
                  <table className="cv-table">
                    <thead>
                      <tr>
                        <th>Parameter</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentActionDoc.params.map((p) => (
                        <tr key={p.name}>
                          <td className="cv-mono cv-accent">{p.name}</td>
                          <td className="cv-mono cv-muted">{p.type}</td>
                          <td>
                            <span className={`cv-req ${p.required ? 'is-required' : ''}`}>
                              {p.required ? 'Required' : 'Optional'}
                            </span>
                          </td>
                          <td>{p.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="cv-kicker" style={{ marginBottom: 10 }}>
                  Example request · {activeLang === 'javascript' ? 'Node' : activeLang === 'curl' ? 'cURL' : activeLang}
                </h3>
                <CodeDisplay code={currentActionDoc[activeLang]} language={activeLang} />
              </div>

              <div>
                <h3 className="cv-kicker" style={{ marginBottom: 10 }}>Example response · JSON</h3>
                <CodeDisplay code={currentActionDoc.response} language="json" />
              </div>
            </article>

            {/* Guides */}
            <section id="authentication" className="cv-panel cv-api-guide">
              <h3>Authentication &amp; security</h3>
              <p>
                Caryvn&apos;s Reseller API authenticates with your account&apos;s unique API key. Every request to{' '}
                <code className="cv-inline-code">/api/v2/</code> must include{' '}
                <code className="cv-inline-code">key=YOUR_API_KEY</code> in the URL-encoded POST payload.
              </p>
              <div className="cv-notice">
                <div>
                  <p style={{ color: 'var(--cv-text)', fontWeight: 600, margin: '0 0 6px' }}>Security guidelines</p>
                  <ul className="cv-api-list" style={{ margin: 0, gap: 6 }}>
                    <li><b>Server-side only.</b> Never expose your API key in client-side code.</li>
                    <li><b>Secure backend.</b> Always route calls through your own server.</li>
                    <li><b>Rotate on leak.</b> Regenerate a key anytime in Account Settings.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="currency" className="cv-panel cv-api-guide">
              <h3>Currency &amp; pricing policy</h3>
              <p>
                All services and virtual numbers operate natively in{' '}
                <strong>Nigerian Naira (NGN — ₦)</strong>.
              </p>
              <div className="cv-api-guide-grid">
                <div className="cv-card">
                  <p className="cv-mono cv-accent" style={{ margin: '0 0 6px', fontSize: '0.8125rem' }}>Rate format</p>
                  <p className="cv-small" style={{ margin: 0 }}>
                    Rates in <code className="cv-inline-code">action=services</code> are the price per{' '}
                    <strong>1,000 units</strong> in NGN. OTP prices are per number.
                  </p>
                </div>
                <div className="cv-card">
                  <p className="cv-mono cv-mint" style={{ margin: '0 0 6px', fontSize: '0.8125rem' }}>Automatic partial refunds</p>
                  <p className="cv-small" style={{ margin: 0 }}>
                    If an order is canceled or partially completed, unfulfilled units are refunded to your
                    wallet automatically. OTP orders refund 100% when no SMS arrives.
                  </p>
                </div>
              </div>
            </section>

            <section id="virtual-numbers" className="cv-panel cv-api-guide cv-api-guide-mint">
              <div className="flex items-center gap-2.5">
                <span className="cv-dot-live" style={{ width: 7, height: 7 }} />
                <h3 style={{ margin: 0 }}>Virtual numbers &amp; SMS verification</h3>
              </div>
              <p>
                Rent temporary numbers for WhatsApp, Telegram, Google, OpenAI, TikTok and 500+ services
                through the same API key. The flow is four calls:{' '}
                <code className="cv-inline-code">otp_services</code> →{' '}
                <code className="cv-inline-code">otp_rent</code> → poll{' '}
                <code className="cv-inline-code">otp_status</code> → optionally{' '}
                <code className="cv-inline-code">otp_cancel</code>.
              </p>
              <div className="cv-notice cv-notice-success" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ color: 'var(--cv-text)', fontWeight: 600, margin: 0, fontSize: '0.8125rem' }}>
                    Numbers are live for 15 minutes
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: '0.75rem', opacity: 0.85 }}>
                    Cancel after 2 minutes for a full refund, or let expiry refund automatically.
                  </p>
                </div>
                <Link href="/dashboard/virtual-numbers" className="cv-btn cv-btn-mint cv-btn-sm">
                  Open OTP hub
                  <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <section id="errors" className="cv-panel cv-api-guide">
              <h3>Error codes reference</h3>
              <p>
                When a request fails, the API responds with a non-200 HTTP status code and a JSON payload
                containing an <code className="cv-inline-code" style={{ color: 'var(--cv-rose)' }}>error</code> message.
              </p>
              <div className="cv-table-wrap">
                <table className="cv-table">
                  <thead>
                    <tr>
                      <th>HTTP</th>
                      <th>Error message</th>
                      <th>Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ERROR_LIST.map((err, idx) => (
                      <tr key={idx}>
                        <td className="cv-mono" style={{ color: 'var(--cv-amber)' }}>{err.code}</td>
                        <td className="cv-mono" style={{ color: 'var(--cv-rose)', fontSize: '0.75rem' }}>{err.error}</td>
                        <td>{err.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="limits" className="cv-panel cv-api-guide">
              <h3>Rate limits &amp; concurrency locks</h3>
              <div className="cv-api-guide-grid">
                <div className="cv-card">
                  <p className="cv-mono" style={{ margin: '0 0 6px', fontSize: '0.8125rem', color: 'var(--cv-amber)' }}>
                    200 requests / minute
                  </p>
                  <p className="cv-small" style={{ margin: 0 }}>
                    API calls are throttled to 200 requests per minute per API key. If exceeded, HTTP 429
                    is returned. Implement exponential backoff for resilience.
                  </p>
                </div>
                <div className="cv-card">
                  <p className="cv-mono cv-accent" style={{ margin: '0 0 6px', fontSize: '0.8125rem' }}>
                    Concurrency lock
                  </p>
                  <p className="cv-small" style={{ margin: 0 }}>
                    Orders for the exact same service and destination link cannot be placed while an earlier
                    order is still active, protecting against duplicate charges.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );

  if (isAuthenticated) {
    return (
      <div className="cv-landing min-h-screen" style={{ background: 'var(--cv-bg)' }}>
        <DashboardShell showBanner={false}>{content}</DashboardShell>
      </div>
    );
  }

  return (
    <div className="cv-landing min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{content}</main>
      <Footer />
    </div>
  );
}
